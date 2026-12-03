// Skill extraction evaluation (plan section 15.1): precision, recall and F1 on a small
// manually labelled set (test/fixtures/labelled-resumes.json).
//   node scripts/evaluate-extraction.js
//
// Predictions = direct detections (aliases + related terms). Implied suggestions
// (MySQL -> SQL) are reported separately because they are suggestions, not detections.
// Results depend on the curated vocabulary and on this small test set; report them as such.
const samples = require('../test/fixtures/labelled-resumes.json');
const { extractSkills } = require('../src/services/skillExtraction.service');
const { catalogueDictionary } = require('../test/helpers');

const dict = catalogueDictionary();
let tp = 0;
let fp = 0;
let fn = 0;
const rows = [];

for (const s of samples) {
  const detections = extractSkills(s.text, dict);
  const predicted = new Set(detections.filter((d) => !d.implied).map((d) => d.skillName));
  const implied = detections.filter((d) => d.implied).map((d) => d.skillName);
  const expected = new Set(s.expected);
  const falsePos = [...predicted].filter((p) => !expected.has(p));
  const falseNeg = [...expected].filter((e) => !predicted.has(e));
  const truePos = [...predicted].filter((p) => expected.has(p));
  tp += truePos.length;
  fp += falsePos.length;
  fn += falseNeg.length;
  rows.push({ id: s.id, tp: truePos.length, fp: falsePos, fn: falseNeg, implied });
}

const precision = tp / Math.max(1, tp + fp);
const recall = tp / Math.max(1, tp + fn);
const f1 = (2 * precision * recall) / Math.max(1e-9, precision + recall);
const pct = (n) => `${(n * 100).toFixed(1)}%`;

console.log(`Samples: ${samples.length}   TP ${tp}   FP ${fp}   FN ${fn}`);
console.log(`Precision ${pct(precision)}   Recall ${pct(recall)}   F1 ${pct(f1)}\n`);
for (const r of rows) {
  const parts = [`${r.id.padEnd(9)} TP ${r.tp}`];
  if (r.fp.length) parts.push(`FP: ${r.fp.join(', ')}`);
  if (r.fn.length) parts.push(`FN: ${r.fn.join(', ')}`);
  if (r.implied.length) parts.push(`(implied: ${r.implied.join(', ')})`);
  console.log(parts.join('   '));
}
