// PDF text extraction (text-based PDFs only).
// Scanned / image-only PDFs have no text layer, so they return little or no text;
// the resume service turns that into a clear message. OCR is a planned enhancement.
const { PDFParse } = require('pdf-parse');

const PDF_SIGNATURE = '%PDF-';

/** Validates the actual file content, not just the extension or MIME type. */
function isPdf(buffer) {
  if (!buffer || buffer.length < 8) return false;
  // The signature must be near the start (some generators add a few junk bytes first).
  return buffer.subarray(0, 1024).toString('latin1').includes(PDF_SIGNATURE);
}

class PdfReadError extends Error {
  constructor(reason) {
    super(reason);
    this.name = 'PdfReadError';
    this.reason = reason; // 'password' | 'invalid'
  }
}

async function extractPdfText(buffer) {
  const parser = new PDFParse({ data: new Uint8Array(buffer) });
  try {
    const result = await parser.getText();
    // Join per-page text ourselves so pdf-parse's "-- 1 of 2 --" markers are not stored.
    const text = Array.isArray(result.pages) && result.pages.length
      ? result.pages.map((p) => p.text || '').join('\n\n')
      : result.text || '';
    return { text: text.replace(/\u0000/g, '').trim(), pageCount: result.total ?? result.pages?.length ?? null };
  } catch (err) {
    if (err?.name === 'PasswordException') throw new PdfReadError('password');
    throw new PdfReadError('invalid');
  } finally {
    await parser.destroy().catch(() => {});
  }
}

module.exports = { isPdf, extractPdfText, PdfReadError };
