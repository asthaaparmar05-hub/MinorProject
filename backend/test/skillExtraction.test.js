const { test } = require('node:test');
const assert = require('node:assert/strict');
const { extractSkills } = require('../src/services/skillExtraction.service');
const { catalogueDictionary } = require('./helpers');

const dict = catalogueDictionary();
const names = (text) => extractSkills(text, dict).filter((d) => !d.implied).map((d) => d.skillName).sort();
const find = (text, name) => extractSkills(text, dict).find((d) => d.skillName === name);

test('detects the plan example skills', () => {
  assert.deepEqual(
    names('Developed projects using Python, SQL and Pandas.\nFamiliar with Power BI and AWS.'),
    ['AWS', 'Pandas', 'Power BI', 'Python', 'SQL'],
  );
});

test('handles multi-word skills and case differences', () => {
  assert.deepEqual(names('MACHINE LEARNING, natural language processing, Data Warehousing'), [
    'Data Warehousing', 'Machine Learning', 'Natural Language Processing',
  ]);
});

test('duplicate mentions produce one detection with an occurrence count', () => {
  const d = find('Python. More Python. Python 3 scripts.', 'Python');
  assert.equal(extractSkills('Python. More Python. Python 3 scripts.', dict).filter((x) => x.skillName === 'Python').length, 1);
  assert.equal(d.occurrences, 3);
});

test('no false matches from substrings', () => {
  // "Java" inside "JavaScript", "SQL" inside "MySQL", "js" inside "node.js", "py" in a filename
  assert.deepEqual(names('JavaScript developer'), ['JavaScript']);
  assert.deepEqual(names('Worked with MySQL and NoSQL stores'), ['MySQL']);
  assert.deepEqual(names('Built APIs in Node.js'), ['Node.js']);
  assert.deepEqual(names('Ran main.py and app.py daily'), []);
  assert.deepEqual(names('HTML pages'), ['HTML']); // "ml" inside "HTML" is not Machine Learning
});

test('longest match wins for overlapping terms', () => {
  assert.deepEqual(names('Java Script and React.js'), ['JavaScript', 'React']);
});

test('ordinary words do not become skills', () => {
  assert.deepEqual(names('I excel at teamwork and I am a go-getter.'), ['Teamwork']);
  assert.deepEqual(names('Rahul R.\nR&D intern'), []);
});

test('single-letter languages only match in list context', () => {
  assert.deepEqual(names('Languages: C, C++, C#, R'), ['C', 'C#', 'C++', 'R']);
  assert.deepEqual(names('Proficient in C and Python'), ['C', 'Python']);
  assert.deepEqual(names('Grade C in Section B'), []);
});

test('related terms are detected with lower confidence than aliases', () => {
  const related = find('Ran hypothesis testing on survey data', 'Statistics');
  const alias = find('Statistical analysis of survey data', 'Statistics');
  assert.ok(related.confidence < alias.confidence);
});

test('implied skills are suggested at the lowest confidence, following chains', () => {
  const all = extractSkills('Built a dashboard in Next.js', dict);
  const react = all.find((d) => d.skillName === 'React');
  const js = all.find((d) => d.skillName === 'JavaScript');
  assert.equal(react.implied, true);
  assert.equal(react.impliedBy, 'Next.js');
  assert.equal(js.implied, true);
  assert.equal(js.impliedBy, 'React');
});

test('bullets, arrows, emoji and non-Latin text around skills are handled', () => {
  assert.deepEqual(names('▪ Python ▪ SQL\n• Pandas → NumPy ✓ 🚀 कौशल: Excel'), ['Excel', 'NumPy', 'Pandas', 'Python', 'SQL']);
});

test('text with no known skills returns an empty list', () => {
  assert.deepEqual(extractSkills('I enjoy cooking and football.', dict), []);
  assert.deepEqual(extractSkills('', dict), []);
});

test('evidence snippet contains the original wording', () => {
  const d = find('Projects: built a churn model using scikit-learn pipelines.', 'scikit-learn');
  assert.match(d.snippet, /scikit-learn pipelines/);
});
