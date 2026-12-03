// Skill extraction: finds candidate skills in free text (resume or profile text).
//
// Approach (deterministic, explainable):
//   1. Run every dictionary term against the text with skill-aware word boundaries.
//   2. Resolve overlaps by keeping the LONGEST match ("Java Script" -> JavaScript, not Java;
//      "machine learning" is not also "learning").
//   3. Group matches per canonical skill (duplicates collapse into one detection).
//   4. Add implied skills (MySQL -> SQL) as low-confidence suggestions.
//
// The output is a list of *mentions*, not proof of proficiency. Students confirm each one.
const { normalizeTextPreservingLength } = require('../utils/text');

const CONFIDENCE = {
  alias: 0.9, // canonical name or exact alias
  caseSensitive: 0.6, // one- or two-letter names like C or R (easily confused with initials)
  related: 0.6, // related evidence terms
  implied: 0.5, // suggested by a more specific skill
  repeatBonus: 0.05,
  max: 0.95,
};
const SNIPPET_RADIUS = 60;
const MAX_TEXT_LENGTH = 200000;

function matchConfidence(matcher) {
  if (matcher.kind === 'RELATED_TERM') return CONFIDENCE.related;
  if (matcher.caseSensitive && matcher.length <= 2) return CONFIDENCE.caseSensitive;
  return CONFIDENCE.alias;
}

function makeSnippet(text, start, end) {
  const from = Math.max(0, start - SNIPPET_RADIUS);
  const to = Math.min(text.length, end + SNIPPET_RADIUS);
  const body = text.slice(from, to).replace(/\s+/g, ' ').trim();
  return `${from > 0 ? '... ' : ''}${body}${to < text.length ? ' ...' : ''}`;
}

/**
 * Pure function.
 * @param {string} rawText
 * @param {{ skillsById: Map, matchers: Array }} dictionary from skillNormalization.buildDictionary
 * @returns {Array<{skillId, skillName, matchedTerm, occurrences, confidence, snippet, implied, impliedBy}>}
 */
function extractSkills(rawText, dictionary) {
  let original = String(rawText || '').normalize('NFKC').slice(0, MAX_TEXT_LENGTH);
  const lower = normalizeTextPreservingLength(original);
  // A few Unicode characters change length when lower-cased; fall back to the
  // normalised text so match positions stay valid.
  if (lower.length !== original.length) original = lower;

  // 1. Collect every candidate match.
  const candidates = [];
  for (const matcher of dictionary.matchers) {
    const haystack = matcher.caseSensitive ? original : lower;
    matcher.regex.lastIndex = 0;
    for (const m of haystack.matchAll(matcher.regex)) {
      candidates.push({ start: m.index, end: m.index + m[0].length, matcher });
    }
  }

  // 2. Longest match wins; ties -> earliest, then true aliases over related terms.
  candidates.sort(
    (a, b) =>
      b.end - b.start - (a.end - a.start) ||
      a.start - b.start ||
      (a.matcher.kind === 'ALIAS' ? 0 : 1) - (b.matcher.kind === 'ALIAS' ? 0 : 1),
  );
  const taken = [];
  const accepted = [];
  for (const c of candidates) {
    if (taken.some((t) => c.start < t.end && t.start < c.end)) continue;
    taken.push(c);
    accepted.push(c);
  }
  accepted.sort((a, b) => a.start - b.start);

  // 3. One detection per canonical skill.
  const bySkill = new Map();
  for (const c of accepted) {
    const confidence = matchConfidence(c.matcher);
    const existing = bySkill.get(c.matcher.skillId);
    if (!existing) {
      bySkill.set(c.matcher.skillId, {
        skillId: c.matcher.skillId,
        matchedTerm: original.slice(c.start, c.end).replace(/\s+/g, ' '),
        occurrences: 1,
        confidence,
        snippet: makeSnippet(original, c.start, c.end),
        implied: false,
        impliedBy: null,
      });
    } else {
      existing.occurrences += 1;
      if (confidence > existing.confidence) {
        existing.confidence = confidence;
        existing.matchedTerm = original.slice(c.start, c.end).replace(/\s+/g, ' ');
        existing.snippet = makeSnippet(original, c.start, c.end);
      }
    }
  }
  for (const d of bySkill.values()) {
    if (d.occurrences > 1) d.confidence = Math.min(CONFIDENCE.max, d.confidence + CONFIDENCE.repeatBonus);
  }

  // 4. Implied skills (follow chains: Next.js -> React -> JavaScript).
  const queue = [...bySkill.values()];
  while (queue.length) {
    const source = queue.shift();
    const skill = dictionary.skillsById.get(source.skillId);
    const targetId = skill?.impliesSkillId;
    if (!targetId || bySkill.has(targetId)) continue;
    const implied = {
      skillId: targetId,
      matchedTerm: skill.name,
      occurrences: 1,
      confidence: CONFIDENCE.implied,
      snippet: source.snippet,
      implied: true,
      impliedBy: skill.name,
    };
    bySkill.set(targetId, implied);
    queue.push(implied);
  }

  return [...bySkill.values()]
    .map((d) => ({ ...d, confidence: Math.round(d.confidence * 100) / 100, skillName: dictionary.skillsById.get(d.skillId)?.name }))
    .sort((a, b) => b.confidence - a.confidence || a.skillName.localeCompare(b.skillName));
}

module.exports = { extractSkills, CONFIDENCE };
