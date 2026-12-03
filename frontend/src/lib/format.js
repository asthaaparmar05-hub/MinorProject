// Labels and colour mappings shared across pages.

export const LEVELS = [
  { value: 0, label: 'None', hint: 'No current knowledge' },
  { value: 1, label: 'Basic', hint: 'Introductory knowledge' },
  { value: 2, label: 'Intermediate', hint: 'Can use it with some independence' },
  { value: 3, label: 'Strong', hint: 'Can apply it confidently' },
];
export const levelLabel = (v) => LEVELS[v]?.label ?? '-';

export const CATEGORY_LABELS = {
  PROGRAMMING: 'Programming languages',
  FRONTEND: 'Frontend development',
  BACKEND: 'Backend development',
  DATABASE: 'Databases',
  DATA_ENGINEERING: 'Data engineering',
  DATA_ANALYSIS: 'Data analysis',
  DATA_SCIENCE: 'Data science',
  MACHINE_LEARNING: 'Machine learning',
  CLOUD_DEVOPS: 'Cloud and DevOps',
  CS_FUNDAMENTALS: 'CS fundamentals',
  TOOLS: 'Tools and platforms',
  SOFT_SKILL: 'Soft skills',
};
export const categoryLabel = (c) => CATEGORY_LABELS[c] || c;

export const IMPORTANCE = {
  HIGH: { label: 'High importance', short: 'High', tone: 'rose' },
  MEDIUM: { label: 'Medium importance', short: 'Medium', tone: 'amber' },
  LOW: { label: 'Low importance', short: 'Low', tone: 'slate' },
};

export const STATUS = {
  MET: { label: 'Met', tone: 'emerald' },
  PARTIAL: { label: 'Needs improvement', tone: 'amber' },
  MISSING: { label: 'Missing', tone: 'rose' },
};

export const PRIORITY = {
  MET: { label: 'Requirement met', tone: 'emerald' },
  IMPROVE: { label: 'Improvement needed', tone: 'amber' },
  HIGH: { label: 'High-priority gap', tone: 'rose' },
};

export const CURRENT_STATE = {
  CONFIRMED: 'Confirmed by you',
  DETECTED_UNCONFIRMED: 'Detected, not confirmed',
  NOT_IN_PROFILE: 'Not in your profile',
};

export const TASK_STATUS = {
  NOT_STARTED: { label: 'Not started', tone: 'slate' },
  IN_PROGRESS: { label: 'In progress', tone: 'indigo' },
  COMPLETED: { label: 'Completed', tone: 'emerald' },
};

export const DIFFICULTY = {
  BEGINNER: { label: 'Beginner', tone: 'emerald' },
  INTERMEDIATE: { label: 'Intermediate', tone: 'amber' },
  ADVANCED: { label: 'Advanced', tone: 'rose' },
};

export function fitTone(fit) {
  if (fit >= 80) return 'emerald';
  if (fit >= 60) return 'indigo';
  if (fit >= 40) return 'amber';
  return 'rose';
}

export function formatDate(value, withTime = false) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(new Date(value));
}

export const pct = (n) => `${Math.round(n * 10) / 10}%`;
