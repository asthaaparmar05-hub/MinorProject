const { test } = require('node:test');
const assert = require('node:assert/strict');
const { orderTasks, planRoadmap } = require('../src/services/roadmapPlanner.service');
const { recommendProjects } = require('../src/services/projectRecommendation.service');

const unit = (skillId, importance, weight, currentLevel, requiredLevel) => ({
  skillId, skillName: skillId, importance, weight, currentLevel, requiredLevel,
  gap: Math.max(0, requiredLevel - currentLevel), priority: requiredLevel - currentLevel >= 2 ? 'HIGH' : requiredLevel - currentLevel === 1 ? 'IMPROVE' : 'MET',
  groupLabel: null, alternatives: [],
});

test('tasks are ordered by weight x gap, then weight, then gap, then name', () => {
  const units = [
    unit('stats', 'MEDIUM', 2, 1, 2), // score 2
    unit('ml', 'HIGH', 3, 0, 2), // score 6
    unit('dl', 'LOW', 1, 0, 1), // score 1
    unit('sql', 'HIGH', 3, 2, 2), // met, excluded
    unit('pandas', 'MEDIUM', 2, 1, 2), // score 2, same as stats -> name order
  ];
  assert.deepEqual(orderTasks(units).map((t) => t.skillId), ['ml', 'pandas', 'stats', 'dl']);
});

test('a prerequisite is scheduled before the skill that builds on it', () => {
  const units = [unit('dl', 'HIGH', 3, 0, 2), unit('ml', 'LOW', 1, 0, 1)];
  const prereqs = new Map([['dl', new Set(['ml'])]]);
  const ordered = orderTasks(units, prereqs);
  assert.deepEqual(ordered.map((t) => t.skillId), ['ml', 'dl']);
  assert.match(ordered[0].orderReason, /before dl/);
});

test('roadmap tasks link to their skill, curated resource and a project', () => {
  const units = [unit('ml', 'HIGH', 3, 0, 2)];
  const tasks = planRoadmap({
    gapUnits: units,
    prerequisites: new Map(),
    skillInfo: new Map([['ml', { learningFocus: 'regression, classification', category: 'MACHINE_LEARNING' }]]),
    resourcesBySkill: new Map([['ml', [{ title: 'ML Crash Course', url: 'https://developers.google.com/machine-learning/crash-course' }]]]),
    projects: [{ id: 'p1', title: 'Customer Segmentation', difficulty: 'INTERMEDIATE', skills: [{ id: 'ml' }] }],
  });
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0].skillId, 'ml');
  assert.equal(tasks[0].sequence, 1);
  assert.equal(tasks[0].title, 'Learn ml (reach Intermediate)');
  assert.equal(tasks[0].resourceUrl, 'https://developers.google.com/machine-learning/crash-course');
  assert.equal(tasks[0].suggestedProjectId, 'p1');
  assert.match(tasks[0].description, /regression, classification/);
});

test('no gaps means no tasks', () => {
  assert.deepEqual(orderTasks([unit('sql', 'HIGH', 3, 3, 2)]), []);
});

test('projects are recommended only for gap skills, ranked by gap score', () => {
  const units = [unit('ml', 'HIGH', 3, 0, 2), unit('stats', 'MEDIUM', 2, 1, 2), unit('python', 'HIGH', 3, 3, 3)];
  const projects = [
    { id: 'seg', title: 'Segmentation', difficulty: 'INTERMEDIATE', skills: [{ id: 'ml', name: 'ML' }, { id: 'python', name: 'Python' }] },
    { id: 'ab', title: 'A/B Test', difficulty: 'INTERMEDIATE', skills: [{ id: 'stats', name: 'Stats' }] },
    { id: 'web', title: 'Portfolio', difficulty: 'BEGINNER', skills: [{ id: 'html', name: 'HTML' }] },
    { id: 'both', title: 'Both', difficulty: 'BEGINNER', skills: [{ id: 'ml', name: 'ML' }, { id: 'stats', name: 'Stats' }] },
  ];
  const recs = recommendProjects({ units, projects });
  assert.deepEqual(recs.map((r) => r.projectId), ['both', 'seg', 'ab']); // 6+2=8, 6, 2 ; portfolio excluded
  assert.deepEqual(recs[0].developsSkillIds, ['ml', 'stats']);
});

test('beginners are not given advanced projects', () => {
  const units = [unit('k8s', 'HIGH', 3, 0, 2), unit('docker', 'HIGH', 3, 0, 2)];
  const projects = [
    { id: 'adv', title: 'Kubernetes', difficulty: 'ADVANCED', skills: [{ id: 'k8s', name: 'K8s' }, { id: 'docker', name: 'Docker' }] },
    { id: 'mid', title: 'Containers', difficulty: 'INTERMEDIATE', skills: [{ id: 'docker', name: 'Docker' }] },
  ];
  assert.deepEqual(recommendProjects({ units, projects }).map((r) => r.projectId), ['mid']);
});
