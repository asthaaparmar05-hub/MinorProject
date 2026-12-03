// Small helper to generate text-based PDF resumes for tests and demos.
const { PDFDocument, StandardFonts } = require('pdf-lib');

async function makePdf(lines, { title } = {}) {
  const doc = await PDFDocument.create();
  if (title) doc.setTitle(title);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const size = 11;
  const maxWidth = 500;
  let page = doc.addPage([595, 842]);
  let y = 790;

  const newLine = (gap = 15) => {
    y -= gap;
    if (y < 60) {
      page = doc.addPage([595, 842]);
      y = 790;
    }
  };

  for (const raw of lines) {
    const isHeading = raw.startsWith('# ');
    const text = isHeading ? raw.slice(2) : raw;
    const f = isHeading ? bold : font;
    const s = isHeading ? 13 : size;
    if (isHeading) newLine(8);
    // simple word wrap
    let line = '';
    for (const word of text.split(' ')) {
      const candidate = line ? `${line} ${word}` : word;
      if (f.widthOfTextAtSize(candidate, s) > maxWidth && line) {
        page.drawText(line, { x: 48, y, size: s, font: f });
        newLine();
        line = word;
      } else {
        line = candidate;
      }
    }
    page.drawText(line, { x: 48, y, size: s, font: f });
    newLine(isHeading ? 18 : 15);
  }
  return Buffer.from(await doc.save());
}

async function makeBlankPdf() {
  const doc = await PDFDocument.create();
  doc.addPage([595, 842]);
  return Buffer.from(await doc.save());
}

const SAMPLE_RESUMES = {
  'rahul-data-science': [
    '# Rahul Sharma (illustrative sample student)',
    'B.Tech Computer Science and Engineering (Data Science), Semester 6',
    '# Skills',
    'Languages: Python, SQL. Libraries: Pandas, NumPy, Matplotlib. Tools: Jupyter Notebook, Git, GitHub.',
    'Familiar with Power BI and Excel. Basic understanding of machine learning and hypothesis testing.',
    '# Projects',
    'Student Management System: built using Python, MySQL and HTML with a simple web interface.',
    'Sales Data Analysis: cleaned and analysed a retail dataset using Pandas and NumPy; created charts with Matplotlib.',
    'Movie Rating Predictor: trained a linear regression model with scikit-learn as a course mini-project.',
    '# Certifications',
    'Python for Data Science (online course), SQL Fundamentals (online course).',
    '# Activities',
    'Member of the college coding club; strong communication skills and teamwork in hackathons.',
  ],
  'priya-web-dev': [
    '# Priya Verma (illustrative sample student)',
    'B.Tech Information Technology, Semester 5',
    '# Technical Skills',
    'HTML5, CSS3, JavaScript (ES6), React.js, Tailwind CSS, Node.js, Express.js, MongoDB, Git.',
    '# Projects',
    'Portfolio website: responsive web design using HTML, CSS and JavaScript, deployed with GitHub Pages.',
    'Notes app: React front end with a REST API built in Node.js and Express; JWT authentication; MongoDB database.',
    '# Other',
    'Agile/Scrum team project experience, problem solving through DSA practice on LeetCode.',
  ],
  'no-known-skills': [
    '# Sample with no technical skills',
    'Enjoys cooking, football and travelling. Volunteered at a local library during summer.',
  ],
};

module.exports = { makePdf, makeBlankPdf, SAMPLE_RESUMES };
