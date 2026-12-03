const { test } = require('node:test');
const assert = require('node:assert/strict');
const { resolveSkill } = require('../src/services/skillNormalization.service');
const { catalogueDictionary } = require('./helpers');

const dict = catalogueDictionary();
const resolve = (term) => resolveSkill(term, dict)?.name ?? null;

test('plan normalisation table maps to canonical skills', () => {
  const table = {
    JS: 'JavaScript',
    'Java Script': 'JavaScript',
    ReactJS: 'React',
    ML: 'Machine Learning',
    NLP: 'Natural Language Processing',
    Py: 'Python',
    'My SQL': 'MySQL',
    Javascript: 'JavaScript',
  };
  for (const [term, expected] of Object.entries(table)) assert.equal(resolve(term), expected, term);
});

test('case, whitespace and hyphen variants normalise the same way', () => {
  assert.equal(resolve('  machine-learning '), 'Machine Learning');
  assert.equal(resolve('SCIKIT-LEARN'), 'scikit-learn');
  assert.equal(resolve('node js'), 'Node.js');
});

test('unknown terms are not silently mapped', () => {
  assert.equal(resolve('blockchain'), null);
  assert.equal(resolve(''), null);
  assert.equal(resolve('Javas'), null);
});

test('related terms are evidence only, never normalised to a skill', () => {
  assert.equal(resolve('hypothesis testing'), null);
  assert.equal(resolve('jenkins'), null);
});

test('catalogue data passes seed validation (no alias collisions, no prerequisite cycles)', () => {
  const { validate } = require('../prisma/seed');
  const exit = process.exit;
  let exited = false;
  process.exit = () => { exited = true; };
  try {
    validate();
  } finally {
    process.exit = exit;
  }
  assert.equal(exited, false);
});
