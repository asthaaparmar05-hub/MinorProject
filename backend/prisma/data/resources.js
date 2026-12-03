// Curated learning resources, keyed by skill slug.
// Only official documentation or well-known free resources. Never invent URLs:
// run `npm run check:links` after editing to confirm every URL still resolves.
// Soft skills intentionally have no links; their roadmap tasks are practice-based.

module.exports = {
  python: [
    { title: 'The Python Tutorial', url: 'https://docs.python.org/3/tutorial/', provider: 'Python Software Foundation', type: 'DOCUMENTATION' },
  ],
  javascript: [
    { title: 'JavaScript Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', provider: 'MDN Web Docs', type: 'DOCUMENTATION' },
    { title: 'The Modern JavaScript Tutorial', url: 'https://javascript.info/', provider: 'javascript.info', type: 'TUTORIAL' },
  ],
  typescript: [
    { title: 'The TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html', provider: 'TypeScript', type: 'DOCUMENTATION' },
  ],
  java: [
    { title: 'Learn Java', url: 'https://dev.java/learn/', provider: 'dev.java (Oracle)', type: 'TUTORIAL' },
  ],
  cpp: [
    { title: 'LearnCpp.com', url: 'https://www.learncpp.com/', provider: 'LearnCpp', type: 'TUTORIAL' },
  ],
  c: [
    { title: 'C language reference', url: 'https://en.cppreference.com/w/c', provider: 'cppreference.com', type: 'DOCUMENTATION' },
  ],
  csharp: [
    { title: 'C# documentation', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/', provider: 'Microsoft Learn', type: 'DOCUMENTATION' },
  ],
  go: [
    { title: 'A Tour of Go', url: 'https://go.dev/tour/', provider: 'The Go Project', type: 'TUTORIAL' },
  ],
  'r-lang': [
    { title: 'R for Data Science (2e)', url: 'https://r4ds.hadley.nz/', provider: 'Wickham, Cetinkaya-Rundel, Grolemund', type: 'BOOK' },
  ],
  php: [
    { title: 'PHP Manual', url: 'https://www.php.net/manual/en/', provider: 'php.net', type: 'DOCUMENTATION' },
  ],
  kotlin: [
    { title: 'Get started with Kotlin', url: 'https://kotlinlang.org/docs/getting-started.html', provider: 'JetBrains', type: 'DOCUMENTATION' },
  ],
  html: [
    { title: 'HTML: HyperText Markup Language', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML', provider: 'MDN Web Docs', type: 'DOCUMENTATION' },
  ],
  css: [
    { title: 'CSS: Cascading Style Sheets', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS', provider: 'MDN Web Docs', type: 'DOCUMENTATION' },
  ],
  react: [
    { title: 'Learn React', url: 'https://react.dev/learn', provider: 'react.dev', type: 'DOCUMENTATION' },
  ],
  nextjs: [
    { title: 'Next.js Learn course', url: 'https://nextjs.org/learn', provider: 'Vercel', type: 'COURSE' },
  ],
  angular: [
    { title: 'Angular tutorials', url: 'https://angular.dev/tutorials', provider: 'angular.dev', type: 'TUTORIAL' },
  ],
  vue: [
    { title: 'Vue.js Guide', url: 'https://vuejs.org/guide/introduction.html', provider: 'vuejs.org', type: 'DOCUMENTATION' },
  ],
  tailwind: [
    { title: 'Tailwind CSS documentation', url: 'https://tailwindcss.com/docs', provider: 'Tailwind Labs', type: 'DOCUMENTATION' },
  ],
  bootstrap: [
    { title: 'Bootstrap: Get started', url: 'https://getbootstrap.com/docs/5.3/getting-started/introduction/', provider: 'Bootstrap', type: 'DOCUMENTATION' },
  ],
  'responsive-design': [
    { title: 'Learn Responsive Design', url: 'https://web.dev/learn/design/', provider: 'web.dev (Google)', type: 'COURSE' },
  ],
  redux: [
    { title: 'Redux Essentials tutorial', url: 'https://redux.js.org/tutorials/essentials/part-1-overview-concepts', provider: 'redux.js.org', type: 'TUTORIAL' },
  ],
  nodejs: [
    { title: 'Introduction to Node.js', url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs', provider: 'Node.js', type: 'DOCUMENTATION' },
  ],
  expressjs: [
    { title: 'Express: Getting started', url: 'https://expressjs.com/en/starter/installing.html', provider: 'expressjs.com', type: 'DOCUMENTATION' },
  ],
  'rest-apis': [
    { title: 'An overview of HTTP', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview', provider: 'MDN Web Docs', type: 'DOCUMENTATION' },
  ],
  django: [
    { title: 'Writing your first Django app', url: 'https://docs.djangoproject.com/en/stable/intro/tutorial01/', provider: 'Django', type: 'TUTORIAL' },
  ],
  flask: [
    { title: 'Flask tutorial', url: 'https://flask.palletsprojects.com/en/stable/tutorial/', provider: 'Pallets', type: 'TUTORIAL' },
  ],
  fastapi: [
    { title: 'FastAPI Tutorial - User Guide', url: 'https://fastapi.tiangolo.com/tutorial/', provider: 'FastAPI', type: 'TUTORIAL' },
  ],
  'spring-boot': [
    { title: 'Building an Application with Spring Boot', url: 'https://spring.io/guides/gs/spring-boot/', provider: 'spring.io', type: 'TUTORIAL' },
  ],
  authentication: [
    { title: 'OWASP Authentication Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html', provider: 'OWASP', type: 'DOCUMENTATION' },
    { title: 'Introduction to JSON Web Tokens', url: 'https://www.jwt.io/introduction', provider: 'jwt.io', type: 'TUTORIAL' },
  ],
  graphql: [
    { title: 'Learn GraphQL', url: 'https://graphql.org/learn/', provider: 'graphql.org', type: 'DOCUMENTATION' },
  ],
  microservices: [
    { title: 'Microservice Architecture patterns', url: 'https://microservices.io/', provider: 'microservices.io', type: 'DOCUMENTATION' },
  ],
  sql: [
    { title: 'SQLBolt interactive lessons', url: 'https://sqlbolt.com/', provider: 'SQLBolt', type: 'PRACTICE' },
    { title: 'PostgreSQL tutorial: The SQL Language', url: 'https://www.postgresql.org/docs/current/tutorial.html', provider: 'PostgreSQL', type: 'DOCUMENTATION' },
  ],
  mysql: [
    { title: 'MySQL Tutorial (Reference Manual)', url: 'https://dev.mysql.com/doc/refman/8.4/en/tutorial.html', provider: 'Oracle MySQL', type: 'DOCUMENTATION' },
  ],
  postgresql: [
    { title: 'PostgreSQL tutorial', url: 'https://www.postgresql.org/docs/current/tutorial.html', provider: 'PostgreSQL', type: 'DOCUMENTATION' },
  ],
  sqlite: [
    { title: 'SQLite quick start', url: 'https://www.sqlite.org/quickstart.html', provider: 'sqlite.org', type: 'DOCUMENTATION' },
  ],
  mongodb: [
    { title: 'MongoDB University', url: 'https://learn.mongodb.com/', provider: 'MongoDB', type: 'COURSE' },
  ],
  redis: [
    { title: 'Redis documentation', url: 'https://redis.io/docs/latest/', provider: 'Redis', type: 'DOCUMENTATION' },
  ],
  'database-design': [
    { title: 'PostgreSQL: Data Definition', url: 'https://www.postgresql.org/docs/current/ddl.html', provider: 'PostgreSQL', type: 'DOCUMENTATION' },
  ],
  etl: [
    { title: 'Data Engineering Zoomcamp', url: 'https://github.com/DataTalksClub/data-engineering-zoomcamp', provider: 'DataTalks.Club', type: 'COURSE' },
  ],
  'apache-spark': [
    { title: 'Spark Quick Start', url: 'https://spark.apache.org/docs/latest/quick-start.html', provider: 'Apache Software Foundation', type: 'DOCUMENTATION' },
  ],
  'apache-airflow': [
    { title: 'Airflow tutorials', url: 'https://airflow.apache.org/docs/apache-airflow/stable/tutorial/index.html', provider: 'Apache Software Foundation', type: 'TUTORIAL' },
  ],
  'apache-kafka': [
    { title: 'Kafka quickstart', url: 'https://kafka.apache.org/quickstart', provider: 'Apache Software Foundation', type: 'TUTORIAL' },
  ],
  'data-warehousing': [
    { title: 'Data Engineering Zoomcamp (data warehouse module)', url: 'https://github.com/DataTalksClub/data-engineering-zoomcamp', provider: 'DataTalks.Club', type: 'COURSE' },
  ],
  excel: [
    { title: 'Excel help & learning', url: 'https://support.microsoft.com/en-us/excel', provider: 'Microsoft Support', type: 'TUTORIAL' },
  ],
  'power-bi': [
    { title: 'Power BI training', url: 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi', provider: 'Microsoft Learn', type: 'COURSE' },
  ],
  tableau: [
    { title: 'Tableau free training videos', url: 'https://www.tableau.com/learn/training', provider: 'Tableau', type: 'COURSE' },
  ],
  'data-visualization': [
    { title: 'Fundamentals of Data Visualization', url: 'https://clauswilke.com/dataviz/', provider: 'Claus O. Wilke', type: 'BOOK' },
  ],
  'data-cleaning': [
    { title: 'Kaggle Learn: Data Cleaning', url: 'https://www.kaggle.com/learn/data-cleaning', provider: 'Kaggle', type: 'COURSE' },
    { title: 'pandas: Working with missing data', url: 'https://pandas.pydata.org/docs/user_guide/missing_data.html', provider: 'pandas', type: 'DOCUMENTATION' },
  ],
  eda: [
    { title: 'NIST/SEMATECH e-Handbook: Exploratory Data Analysis', url: 'https://www.itl.nist.gov/div898/handbook/eda/eda.htm', provider: 'NIST', type: 'BOOK' },
    { title: 'Kaggle Learn: Pandas', url: 'https://www.kaggle.com/learn/pandas', provider: 'Kaggle', type: 'COURSE' },
  ],
  statistics: [
    { title: 'Statistics and probability', url: 'https://www.khanacademy.org/math/statistics-probability', provider: 'Khan Academy', type: 'COURSE' },
    { title: 'OpenIntro Statistics', url: 'https://www.openintro.org/book/os/', provider: 'OpenIntro', type: 'BOOK' },
  ],
  pandas: [
    { title: '10 minutes to pandas', url: 'https://pandas.pydata.org/docs/user_guide/10min.html', provider: 'pandas', type: 'DOCUMENTATION' },
  ],
  numpy: [
    { title: 'NumPy: the absolute basics for beginners', url: 'https://numpy.org/doc/stable/user/absolute_beginners.html', provider: 'NumPy', type: 'DOCUMENTATION' },
  ],
  matplotlib: [
    { title: 'Matplotlib quick start guide', url: 'https://matplotlib.org/stable/users/explain/quick_start.html', provider: 'Matplotlib', type: 'DOCUMENTATION' },
  ],
  seaborn: [
    { title: 'Seaborn user guide and tutorial', url: 'https://seaborn.pydata.org/tutorial.html', provider: 'seaborn', type: 'TUTORIAL' },
  ],
  jupyter: [
    { title: 'Jupyter: Get started', url: 'https://docs.jupyter.org/en/latest/start/index.html', provider: 'Project Jupyter', type: 'DOCUMENTATION' },
  ],
  'ml-math': [
    { title: 'Mathematics for Machine Learning (free book)', url: 'https://mml-book.github.io/', provider: 'Deisenroth, Faisal, Ong', type: 'BOOK' },
  ],
  'feature-engineering': [
    { title: 'Kaggle Learn: Feature Engineering', url: 'https://www.kaggle.com/learn/feature-engineering', provider: 'Kaggle', type: 'COURSE' },
  ],
  'machine-learning': [
    { title: 'Machine Learning Crash Course', url: 'https://developers.google.com/machine-learning/crash-course', provider: 'Google', type: 'COURSE' },
    { title: 'Kaggle Learn: Intro to Machine Learning', url: 'https://www.kaggle.com/learn/intro-to-machine-learning', provider: 'Kaggle', type: 'COURSE' },
  ],
  'deep-learning': [
    { title: 'Dive into Deep Learning', url: 'https://d2l.ai/', provider: 'd2l.ai', type: 'BOOK' },
  ],
  'scikit-learn': [
    { title: 'scikit-learn: Getting Started', url: 'https://scikit-learn.org/stable/getting_started.html', provider: 'scikit-learn', type: 'DOCUMENTATION' },
  ],
  tensorflow: [
    { title: 'TensorFlow tutorials', url: 'https://www.tensorflow.org/tutorials', provider: 'Google', type: 'TUTORIAL' },
  ],
  keras: [
    { title: 'Getting started with Keras', url: 'https://keras.io/getting_started/', provider: 'Keras', type: 'DOCUMENTATION' },
  ],
  pytorch: [
    { title: 'PyTorch: Learn the Basics', url: 'https://docs.pytorch.org/tutorials/beginner/basics/intro.html', provider: 'PyTorch', type: 'TUTORIAL' },
  ],
  nlp: [
    { title: 'Hugging Face LLM Course', url: 'https://huggingface.co/learn/llm-course', provider: 'Hugging Face', type: 'COURSE' },
    { title: 'Natural Language Processing with Python (NLTK book)', url: 'https://www.nltk.org/book/', provider: 'NLTK', type: 'BOOK' },
  ],
  'computer-vision': [
    { title: 'CS231n course notes', url: 'https://cs231n.github.io/', provider: 'Stanford University', type: 'COURSE' },
  ],
  opencv: [
    { title: 'OpenCV-Python tutorials', url: 'https://docs.opencv.org/4.x/d6/d00/tutorial_py_root.html', provider: 'OpenCV', type: 'TUTORIAL' },
  ],
  mlops: [
    { title: 'Made With ML', url: 'https://madewithml.com/', provider: 'Made With ML', type: 'COURSE' },
  ],
  llms: [
    { title: 'Hugging Face LLM Course', url: 'https://huggingface.co/learn/llm-course', provider: 'Hugging Face', type: 'COURSE' },
  ],
  aws: [
    { title: 'Getting Started with AWS', url: 'https://aws.amazon.com/getting-started/', provider: 'Amazon Web Services', type: 'TUTORIAL' },
  ],
  azure: [
    { title: 'Azure training', url: 'https://learn.microsoft.com/en-us/training/azure/', provider: 'Microsoft Learn', type: 'COURSE' },
  ],
  gcp: [
    { title: 'Google Cloud training', url: 'https://cloud.google.com/learn/training', provider: 'Google Cloud', type: 'COURSE' },
  ],
  'cloud-computing': [
    { title: 'What is cloud computing?', url: 'https://aws.amazon.com/what-is-cloud-computing/', provider: 'Amazon Web Services', type: 'DOCUMENTATION' },
  ],
  docker: [
    { title: 'Docker: Get started', url: 'https://docs.docker.com/get-started/', provider: 'Docker', type: 'TUTORIAL' },
  ],
  kubernetes: [
    { title: 'Learn Kubernetes Basics', url: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/', provider: 'kubernetes.io', type: 'TUTORIAL' },
  ],
  'ci-cd': [
    { title: 'GitHub Actions documentation', url: 'https://docs.github.com/en/actions', provider: 'GitHub', type: 'DOCUMENTATION' },
  ],
  linux: [
    { title: 'The Linux command line for beginners', url: 'https://ubuntu.com/tutorials/command-line-for-beginners', provider: 'Ubuntu', type: 'TUTORIAL' },
    { title: 'The Linux Command Line (free book)', url: 'https://linuxcommand.org/tlcl.php', provider: 'William Shotts', type: 'BOOK' },
  ],
  'shell-scripting': [
    { title: 'Writing Shell Scripts', url: 'https://linuxcommand.org/lc3_writing_shell_scripts.php', provider: 'LinuxCommand.org', type: 'TUTORIAL' },
  ],
  terraform: [
    { title: 'Terraform tutorials', url: 'https://developer.hashicorp.com/terraform/tutorials', provider: 'HashiCorp', type: 'TUTORIAL' },
  ],
  dsa: [
    { title: 'MIT 6.006 Introduction to Algorithms', url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/', provider: 'MIT OpenCourseWare', type: 'COURSE' },
    { title: 'Algorithms for Competitive Programming', url: 'https://cp-algorithms.com/', provider: 'cp-algorithms', type: 'PRACTICE' },
  ],
  oop: [
    { title: 'Object-Oriented Programming Concepts', url: 'https://docs.oracle.com/javase/tutorial/java/concepts/index.html', provider: 'Oracle', type: 'TUTORIAL' },
    { title: 'Python tutorial: Classes', url: 'https://docs.python.org/3/tutorial/classes.html', provider: 'Python Software Foundation', type: 'DOCUMENTATION' },
  ],
  'operating-systems': [
    { title: 'Operating Systems: Three Easy Pieces', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/', provider: 'Arpaci-Dusseau', type: 'BOOK' },
  ],
  'computer-networks': [
    { title: 'Computer Networks: A Systems Approach', url: 'https://book.systemsapproach.org/', provider: 'Peterson & Davie', type: 'BOOK' },
  ],
  'system-design': [
    { title: 'The System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', provider: 'Donne Martin', type: 'TUTORIAL' },
  ],
  'software-testing': [
    { title: 'Jest: Getting Started', url: 'https://jestjs.io/docs/getting-started', provider: 'Jest', type: 'DOCUMENTATION' },
    { title: 'pytest: Get Started', url: 'https://docs.pytest.org/en/stable/getting-started.html', provider: 'pytest', type: 'DOCUMENTATION' },
  ],
  git: [
    { title: 'Pro Git (free book)', url: 'https://git-scm.com/book/en/v2', provider: 'git-scm.com', type: 'BOOK' },
    { title: 'Learn Git Branching', url: 'https://learngitbranching.js.org/', provider: 'learngitbranching.js.org', type: 'PRACTICE' },
  ],
  github: [
    { title: 'GitHub Skills', url: 'https://skills.github.com/', provider: 'GitHub', type: 'COURSE' },
  ],
  agile: [
    { title: 'The Scrum Guide', url: 'https://scrumguides.org/scrum-guide.html', provider: 'Schwaber & Sutherland', type: 'DOCUMENTATION' },
  ],
};
