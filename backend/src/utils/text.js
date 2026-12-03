// Text normalisation shared by the seed script, skill extraction and skill search.
// The SAME function must be used for dictionary terms and for resume text,
// otherwise aliases and text will not line up.

/**
 * Normalise a skill term for lookup and uniqueness checks.
 * - Unicode NFKC, lower-case
 * - unicode dashes -> '-'
 * - hyphen/underscore between letters or digits -> space ("scikit-learn" -> "scikit learn")
 * - collapse whitespace
 * Keeps characters that matter in skill names: + # . / &
 */
function normalizeTerm(value) {
  return String(value)
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[‐-―−]/g, '-')
    .replace(/(?<=[a-z0-9])[-_](?=[a-z0-9])/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Length-preserving normalisation for resume text, so match positions map back
 * to the original text (used for evidence snippets). Same rules as normalizeTerm
 * except whitespace is replaced 1:1 instead of collapsed.
 */
function normalizeTextPreservingLength(value) {
  return String(value)
    .toLowerCase()
    .replace(/[‐-―−]/g, '-')
    .replace(/(?<=[a-z0-9])[-_](?=[a-z0-9])/g, ' ')
    .replace(/\s/g, ' ');
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { normalizeTerm, normalizeTextPreservingLength, escapeRegExp };
