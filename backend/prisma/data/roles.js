// Curated career-role knowledge base (first release: technology / data roles).
//
// Each requirement is either:
//   { skill: '<slug>', importance: 'HIGH'|'MEDIUM'|'LOW', level: 1|2|3 }
// or an alternative group, where the student's best skill in the group counts:
//   { group: '<key>', label: '<shown to students>', skills: ['<slug>', ...], importance, level }
//
// Levels: 1 Basic, 2 Intermediate, 3 Strong.  Weights: HIGH 3, MEDIUM 2, LOW 1.
//
// IMPORTANT: these requirement sets are a curated, illustrative baseline for entry-level
// roles, written for this project. They are NOT derived from a live job-market dataset.
// Review them with a mentor/placement cell and update `lastReviewedAt` when you do.

const REVIEWED = '2026-12-04';
const SOURCE =
  'Curated for NoCapSkills from common entry-level expectations for this role. ' +
  'Illustrative baseline, not a live labour-market dataset. Review with a mentor or placement cell before relying on it.';

const CLOUD_GROUP = (importance, level) => ({
  group: 'cloud-platform', label: 'Cloud platform (AWS, Azure or Google Cloud)',
  skills: ['aws', 'azure', 'gcp'], importance, level,
});

module.exports = [
  {
    slug: 'data-analyst', name: 'Data Analyst', category: 'Data & Analytics',
    description: 'Turns business data into answers: cleans data, analyses it with SQL, spreadsheets and Python, and communicates findings through dashboards and reports.',
    requirements: [
      { skill: 'sql', importance: 'HIGH', level: 2 },
      { skill: 'excel', importance: 'HIGH', level: 2 },
      { skill: 'statistics', importance: 'HIGH', level: 2 },
      { skill: 'data-visualization', importance: 'HIGH', level: 2 },
      { skill: 'data-cleaning', importance: 'HIGH', level: 2 },
      { group: 'bi-tool', label: 'BI tool (Power BI or Tableau)', skills: ['power-bi', 'tableau'], importance: 'MEDIUM', level: 2 },
      { skill: 'python', importance: 'MEDIUM', level: 2 },
      { skill: 'pandas', importance: 'MEDIUM', level: 1 },
      { skill: 'eda', importance: 'MEDIUM', level: 2 },
      { skill: 'communication', importance: 'MEDIUM', level: 2 },
      { skill: 'business-acumen', importance: 'LOW', level: 1 },
    ],
  },
  {
    slug: 'data-scientist', name: 'Data Scientist', category: 'Data & Analytics',
    description: 'Uses statistics and machine learning to build models that answer questions or make predictions from data, and explains the results to non-technical people.',
    requirements: [
      { skill: 'python', importance: 'HIGH', level: 3 },
      { skill: 'statistics', importance: 'HIGH', level: 3 },
      { skill: 'machine-learning', importance: 'HIGH', level: 2 },
      { skill: 'sql', importance: 'HIGH', level: 2 },
      { skill: 'pandas', importance: 'HIGH', level: 2 },
      { skill: 'scikit-learn', importance: 'MEDIUM', level: 2 },
      { skill: 'numpy', importance: 'MEDIUM', level: 2 },
      { skill: 'eda', importance: 'MEDIUM', level: 2 },
      { skill: 'data-visualization', importance: 'MEDIUM', level: 2 },
      { skill: 'ml-math', importance: 'MEDIUM', level: 2 },
      { skill: 'feature-engineering', importance: 'MEDIUM', level: 1 },
      { skill: 'communication', importance: 'MEDIUM', level: 2 },
      { skill: 'deep-learning', importance: 'LOW', level: 1 },
    ],
  },
  {
    slug: 'ml-engineer', name: 'Machine Learning Engineer', category: 'AI & Machine Learning',
    description: 'Builds, trains and deploys machine learning models into production systems, with a focus on reliability, performance and maintainable ML pipelines.',
    requirements: [
      { skill: 'python', importance: 'HIGH', level: 3 },
      { skill: 'machine-learning', importance: 'HIGH', level: 3 },
      { skill: 'deep-learning', importance: 'HIGH', level: 2 },
      { skill: 'ml-math', importance: 'HIGH', level: 2 },
      { group: 'dl-framework', label: 'Deep learning framework (PyTorch or TensorFlow)', skills: ['pytorch', 'tensorflow'], importance: 'HIGH', level: 2 },
      { skill: 'scikit-learn', importance: 'MEDIUM', level: 2 },
      { skill: 'mlops', importance: 'MEDIUM', level: 2 },
      { skill: 'dsa', importance: 'MEDIUM', level: 2 },
      { skill: 'git', importance: 'MEDIUM', level: 2 },
      { skill: 'docker', importance: 'MEDIUM', level: 1 },
      { skill: 'sql', importance: 'LOW', level: 1 },
      CLOUD_GROUP('LOW', 1),
    ],
  },
  {
    slug: 'frontend-developer', name: 'Frontend Developer', category: 'Software Development',
    description: 'Builds the parts of web applications that users see and interact with, turning designs into accessible, responsive interfaces.',
    requirements: [
      { skill: 'html', importance: 'HIGH', level: 3 },
      { skill: 'css', importance: 'HIGH', level: 3 },
      { skill: 'javascript', importance: 'HIGH', level: 3 },
      { group: 'frontend-framework', label: 'Frontend framework (React, Angular or Vue)', skills: ['react', 'angular', 'vue'], importance: 'HIGH', level: 2 },
      { skill: 'responsive-design', importance: 'HIGH', level: 2 },
      { skill: 'git', importance: 'MEDIUM', level: 2 },
      { skill: 'typescript', importance: 'MEDIUM', level: 1 },
      { skill: 'rest-apis', importance: 'MEDIUM', level: 1 },
      { skill: 'problem-solving', importance: 'MEDIUM', level: 1 },
      { group: 'css-framework', label: 'CSS framework (Tailwind CSS or Bootstrap)', skills: ['tailwind', 'bootstrap'], importance: 'LOW', level: 1 },
      { skill: 'software-testing', importance: 'LOW', level: 1 },
    ],
  },
  {
    slug: 'backend-developer', name: 'Backend Developer', category: 'Software Development',
    description: 'Builds the server side of applications: APIs, business logic, databases, authentication and integrations. Node.js, Java and Python stacks are all accepted.',
    requirements: [
      { group: 'server-language', label: 'Server-side stack (Node.js, Java or Python)', skills: ['nodejs', 'java', 'python'], importance: 'HIGH', level: 2 },
      { group: 'backend-framework', label: 'Back-end framework (Express, Spring Boot, Django, FastAPI or Flask)',
        skills: ['expressjs', 'spring-boot', 'django', 'fastapi', 'flask'], importance: 'HIGH', level: 2 },
      { skill: 'rest-apis', importance: 'HIGH', level: 2 },
      { skill: 'sql', importance: 'HIGH', level: 2 },
      { skill: 'database-design', importance: 'MEDIUM', level: 2 },
      { skill: 'authentication', importance: 'MEDIUM', level: 2 },
      { skill: 'git', importance: 'MEDIUM', level: 2 },
      { skill: 'dsa', importance: 'MEDIUM', level: 2 },
      { skill: 'docker', importance: 'LOW', level: 1 },
      { skill: 'software-testing', importance: 'LOW', level: 1 },
      { skill: 'computer-networks', importance: 'LOW', level: 1 },
    ],
  },
  {
    slug: 'full-stack-developer', name: 'Full Stack Developer', category: 'Software Development',
    description: 'Works across front end and back end: builds user interfaces, APIs and databases, and ships complete features end to end.',
    requirements: [
      { skill: 'javascript', importance: 'HIGH', level: 3 },
      { skill: 'html', importance: 'HIGH', level: 2 },
      { skill: 'css', importance: 'HIGH', level: 2 },
      { group: 'frontend-framework', label: 'Frontend framework (React, Angular or Vue)', skills: ['react', 'angular', 'vue'], importance: 'HIGH', level: 2 },
      { group: 'backend-framework', label: 'Back-end framework (Express, Spring Boot, Django, FastAPI or Flask)',
        skills: ['expressjs', 'spring-boot', 'django', 'fastapi', 'flask'], importance: 'HIGH', level: 2 },
      { skill: 'rest-apis', importance: 'HIGH', level: 2 },
      { skill: 'git', importance: 'HIGH', level: 2 },
      { group: 'database', label: 'Database (SQL or MongoDB)', skills: ['sql', 'mongodb'], importance: 'MEDIUM', level: 2 },
      { skill: 'authentication', importance: 'MEDIUM', level: 1 },
      { skill: 'database-design', importance: 'MEDIUM', level: 1 },
      { skill: 'responsive-design', importance: 'MEDIUM', level: 1 },
      { skill: 'docker', importance: 'LOW', level: 1 },
    ],
  },
  {
    slug: 'software-developer', name: 'Software Developer', category: 'Software Development',
    description: 'Designs, writes and tests software using strong programming fundamentals. This is the general role most campus placement drives recruit for.',
    requirements: [
      { skill: 'dsa', importance: 'HIGH', level: 3 },
      { group: 'core-language', label: 'Core programming language (Java, C++, Python or C#)',
        skills: ['java', 'cpp', 'python', 'csharp'], importance: 'HIGH', level: 3 },
      { skill: 'oop', importance: 'HIGH', level: 2 },
      { skill: 'problem-solving', importance: 'HIGH', level: 2 },
      { skill: 'sql', importance: 'MEDIUM', level: 2 },
      { skill: 'git', importance: 'MEDIUM', level: 2 },
      { skill: 'software-testing', importance: 'MEDIUM', level: 1 },
      { skill: 'teamwork', importance: 'MEDIUM', level: 1 },
      { skill: 'operating-systems', importance: 'LOW', level: 1 },
      { skill: 'computer-networks', importance: 'LOW', level: 1 },
      { skill: 'system-design', importance: 'LOW', level: 1 },
    ],
  },
  {
    slug: 'cloud-engineer', name: 'Cloud Engineer', category: 'Cloud & DevOps',
    description: 'Designs, deploys and operates infrastructure on cloud platforms, automating deployments and keeping systems secure, reliable and cost-effective.',
    requirements: [
      CLOUD_GROUP('HIGH', 2),
      { skill: 'linux', importance: 'HIGH', level: 2 },
      { skill: 'computer-networks', importance: 'HIGH', level: 2 },
      { skill: 'docker', importance: 'HIGH', level: 2 },
      { skill: 'cloud-computing', importance: 'HIGH', level: 2 },
      { skill: 'ci-cd', importance: 'MEDIUM', level: 2 },
      { skill: 'shell-scripting', importance: 'MEDIUM', level: 2 },
      { skill: 'git', importance: 'MEDIUM', level: 2 },
      { skill: 'kubernetes', importance: 'MEDIUM', level: 1 },
      { skill: 'terraform', importance: 'MEDIUM', level: 1 },
      { skill: 'python', importance: 'LOW', level: 1 },
    ],
  },
  {
    slug: 'bi-analyst', name: 'Business Intelligence Analyst', category: 'Data & Analytics',
    description: 'Builds the dashboards, reports and data models that business teams use to track performance and make decisions.',
    requirements: [
      { skill: 'sql', importance: 'HIGH', level: 3 },
      { group: 'bi-tool', label: 'BI tool (Power BI or Tableau)', skills: ['power-bi', 'tableau'], importance: 'HIGH', level: 2 },
      { skill: 'data-visualization', importance: 'HIGH', level: 2 },
      { skill: 'excel', importance: 'HIGH', level: 2 },
      { skill: 'business-acumen', importance: 'HIGH', level: 2 },
      { skill: 'communication', importance: 'HIGH', level: 2 },
      { skill: 'data-cleaning', importance: 'MEDIUM', level: 2 },
      { skill: 'presentation-skills', importance: 'MEDIUM', level: 2 },
      { skill: 'data-warehousing', importance: 'MEDIUM', level: 1 },
      { skill: 'database-design', importance: 'MEDIUM', level: 1 },
      { skill: 'statistics', importance: 'MEDIUM', level: 1 },
    ],
  },
  {
    slug: 'data-engineer', name: 'Data Engineer', category: 'Data & Analytics',
    description: 'Builds and maintains the pipelines and storage that move data from source systems into warehouses and analytics tools, reliably and at scale.',
    requirements: [
      { skill: 'sql', importance: 'HIGH', level: 3 },
      { skill: 'python', importance: 'HIGH', level: 2 },
      { skill: 'etl', importance: 'HIGH', level: 2 },
      { skill: 'data-warehousing', importance: 'HIGH', level: 2 },
      { skill: 'database-design', importance: 'MEDIUM', level: 2 },
      { skill: 'apache-spark', importance: 'MEDIUM', level: 2 },
      { skill: 'git', importance: 'MEDIUM', level: 2 },
      { skill: 'apache-airflow', importance: 'MEDIUM', level: 1 },
      { skill: 'linux', importance: 'MEDIUM', level: 1 },
      CLOUD_GROUP('MEDIUM', 1),
      { skill: 'docker', importance: 'LOW', level: 1 },
      { skill: 'apache-kafka', importance: 'LOW', level: 1 },
    ],
  },
].map((role) => ({ ...role, sourceNotes: SOURCE, lastReviewedAt: REVIEWED }));
