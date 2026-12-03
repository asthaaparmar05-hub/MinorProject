const { test } = require('node:test');
const assert = require('node:assert/strict');
const { evaluateRole, rankRoles, buildStudentLevels } = require('../src/services/gapAnalysis.service');
const { req } = require('./helpers');

const confirmed = (entries) =>
  buildStudentLevels(Object.entries(entries).map(([skillId, proficiency]) => ({ skillId, status: 'CONFIRMED', proficiency })));

// Fixed example role: Python H3, SQL H2, Statistics M2, Deep Learning L1
const role = {
  id: 'ds',
  name: 'Data Scientist (test)',
  requirements: [
    req('python', 'HIGH', 3, { sortOrder: 0 }),
    req('sql', 'HIGH', 2, { sortOrder: 1 }),
    req('stats', 'MEDIUM', 2, { sortOrder: 2 }),
    req('dl', 'LOW', 1, { sortOrder: 3 }),
  ],
};

test('fit score follows the documented formula (hand-calculated)', () => {
  // python 3/3, sql 3 (capped at 2), stats 1/2, dl 0/1
  // covered = 3*3 + 3*2 + 2*1 + 1*0 = 17 ; required = 3*3 + 3*2 + 2*2 + 1*1 = 20 -> 85%
  // proficiencyIndex (synopsis formula) = (3*3 + 3*3 + 2*1 + 1*0) / (3 * (3+3+2+1)) = 20/27 -> 74.1%
  const r = evaluateRole(role, confirmed({ python: 3, sql: 3, stats: 1 }));
  assert.equal(r.fitScore, 85);
  assert.equal(r.proficiencyIndex, 74.1);
});

test('a student meeting every requirement has no gaps and 100% fit', () => {
  const r = evaluateRole(role, confirmed({ python: 3, sql: 2, stats: 2, dl: 1 }));
  assert.equal(r.fitScore, 100);
  assert.ok(r.units.every((u) => u.gap === 0 && u.status === 'MET' && u.priority === 'MET'));
});

test('missing skills are gaps, with the documented priority interpretation', () => {
  const r = evaluateRole(role, confirmed({ python: 2, sql: 2 }));
  const byId = Object.fromEntries(r.units.map((u) => [u.skillId, u]));
  assert.equal(byId.python.gap, 1);
  assert.equal(byId.python.priority, 'IMPROVE');
  assert.equal(byId.python.status, 'PARTIAL');
  assert.equal(byId.stats.gap, 2);
  assert.equal(byId.stats.priority, 'HIGH');
  assert.equal(byId.stats.status, 'MISSING');
});

test('same input always gives the same output', () => {
  const levels = confirmed({ python: 2, stats: 1 });
  assert.deepEqual(evaluateRole(role, levels), evaluateRole(role, levels));
});

test('higher proficiency never reduces the fit score', () => {
  for (const skill of ['python', 'sql', 'stats', 'dl']) {
    for (let level = 0; level < 3; level += 1) {
      const lower = evaluateRole(role, confirmed({ [skill]: level })).fitScore;
      const higher = evaluateRole(role, confirmed({ [skill]: level + 1 })).fitScore;
      assert.ok(higher >= lower, `${skill} ${level}->${level + 1}`);
    }
  }
});

test('higher-importance requirements have a greater effect', () => {
  const twoSkillRole = { id: 'x', name: 'X', requirements: [req('a', 'HIGH', 2), req('b', 'LOW', 2, { sortOrder: 1 })] };
  const highMet = evaluateRole(twoSkillRole, confirmed({ a: 2 })).fitScore;
  const lowMet = evaluateRole(twoSkillRole, confirmed({ b: 2 })).fitScore;
  assert.equal(highMet, 75); // 3*2 / (3*2 + 1*2)
  assert.equal(lowMet, 25);
});

test('alternative groups count once and use the best option', () => {
  const groupRole = {
    id: 'sd', name: 'SD', requirements: [
      req('java', 'HIGH', 3, { groupKey: 'lang', groupLabel: 'Core language', sortOrder: 0 }),
      req('python', 'HIGH', 3, { groupKey: 'lang', groupLabel: 'Core language', sortOrder: 1 }),
      req('dsa', 'HIGH', 3, { sortOrder: 2 }),
    ],
  };
  const r = evaluateRole(groupRole, confirmed({ python: 3 }));
  assert.equal(r.units.length, 2);
  const lang = r.units[0];
  assert.equal(lang.skillId, 'python');
  assert.deepEqual(lang.alternatives, ['java']);
  assert.equal(lang.status, 'MET');
  assert.equal(r.fitScore, 50);
});

test('unconfirmed detections count as zero but are labelled differently from unknown skills', () => {
  const levels = buildStudentLevels([
    { skillId: 'python', status: 'PENDING', proficiency: null },
    { skillId: 'sql', status: 'REJECTED', proficiency: null },
    { skillId: 'stats', status: 'CONFIRMED', proficiency: 0 },
  ]);
  const byId = Object.fromEntries(evaluateRole(role, levels).units.map((u) => [u.skillId, u]));
  assert.equal(byId.python.currentLevel, 0);
  assert.equal(byId.python.currentState, 'DETECTED_UNCONFIRMED');
  assert.match(byId.python.explanation, /not confirmed/);
  assert.equal(byId.sql.currentState, 'NOT_IN_PROFILE');
  assert.equal(byId.stats.currentState, 'CONFIRMED');
  assert.match(byId.stats.explanation, /marked this as None/);
});

test('explanations match the calculation', () => {
  const r = evaluateRole(role, confirmed({ python: 3, sql: 1 }));
  assert.ok(r.explanation.some((e) => e.startsWith('Matched: python')));
  assert.ok(r.explanation.some((e) => e.includes('sql (Basic -> Intermediate)')));
  assert.ok(r.explanation.some((e) => e.startsWith('Missing:') && e.includes('stats') && e.includes('dl')));
});

test('ranking is by fit score, preferences only flag roles', () => {
  const a = { roleId: 'a', roleName: 'Alpha', fitScore: 50, proficiencyIndex: 40 };
  const b = { roleId: 'b', roleName: 'Beta', fitScore: 80, proficiencyIndex: 60 };
  const ranked = rankRoles([a, b], ['a']);
  assert.deepEqual(ranked.map((r) => r.roleId), ['b', 'a']);
  assert.equal(ranked[1].isPreferred, true);
  assert.equal(ranked[1].rank, 2);
});
