// Generates illustrative sample resume PDFs for demos and manual testing.
//   node scripts/make-sample-resumes.js   -> writes ../samples/*.pdf
const fs = require('node:fs');
const path = require('node:path');
const { makePdf, makeBlankPdf, SAMPLE_RESUMES } = require('./lib/pdf');

(async () => {
  const outDir = path.join(__dirname, '..', '..', 'samples');
  fs.mkdirSync(outDir, { recursive: true });
  for (const [name, lines] of Object.entries(SAMPLE_RESUMES)) {
    fs.writeFileSync(path.join(outDir, `${name}.pdf`), await makePdf(lines, { title: name }));
  }
  fs.writeFileSync(path.join(outDir, 'scanned-image-only.pdf'), await makeBlankPdf());
  console.log(`Sample resumes written to ${outDir}`);
})();
