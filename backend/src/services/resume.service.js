// Resume processing workflow:
//   validate file -> extract text -> detect skills -> save resume + evidence
//   -> add new detections to the student's skills as PENDING (awaiting confirmation)
const prisma = require('../config/database');
const { badRequest, notFound, unprocessable } = require('../utils/apiResponse');
const { isPdf, extractPdfText } = require('./pdfExtraction.service');
const { getDictionary } = require('./skillNormalization.service');
const { extractSkills } = require('./skillExtraction.service');

const MIN_TEXT_CHARS = 30;
const MAX_STORED_TEXT = 100000;

const MESSAGES = {
  notPdf: 'This file is not a valid PDF. Please upload a PDF exported from Word, Google Docs or a resume builder.',
  password: 'This PDF is password-protected. Remove the password and upload it again.',
  invalid: 'We could not read this PDF. It may be damaged. Try exporting it again.',
  saveFailed: 'We read your resume but could not save the results. Please try again in a moment.',
  noText:
    'No readable text was found in this PDF. This usually means it is a scanned image. ' +
    'Upload a text-based PDF, or add your skills manually on My Skills.',
};

function safeFileName(name) {
  return String(name || 'resume.pdf').replace(/[^\w.\- ()]/g, '_').slice(0, 150);
}

async function failResume(id, message) {
  await prisma.resume.update({ where: { id }, data: { status: 'FAILED', errorMessage: message } });
  return unprocessable(message);
}

async function processUpload(userId, file) {
  if (!file?.buffer?.length) throw badRequest('Please choose a PDF file to upload.', [{ field: 'resume', message: 'File is required' }]);
  if (!isPdf(file.buffer)) throw badRequest(MESSAGES.notPdf, [{ field: 'resume', message: 'Not a PDF file' }]);

  const resume = await prisma.resume.create({
    data: { userId, fileName: safeFileName(file.originalname), fileSizeBytes: file.size, status: 'PROCESSING' },
  });

  let text;
  let pageCount;
  try {
    ({ text, pageCount } = await extractPdfText(file.buffer));
  } catch (err) {
    throw await failResume(resume.id, MESSAGES[err.reason] || MESSAGES.invalid);
  }
  if (text.replace(/\s/g, '').length < MIN_TEXT_CHARS) throw await failResume(resume.id, MESSAGES.noText);

  let detections;
  let result;
  try {
    detections = extractSkills(text, await getDictionary());
    result = await saveResults(userId, resume.id, text, pageCount, detections);
  } catch (err) {
    // Never leave a resume stuck in PROCESSING: record the failure, then let the
    // error handler return a safe 500 (details are logged server-side only).
    await prisma.resume
      .update({ where: { id: resume.id }, data: { status: 'FAILED', errorMessage: MESSAGES.saveFailed } })
      .catch(() => {});
    throw err;
  }

  return { resume: await getResume(userId, resume.id), summary: { detected: detections.length, ...result } };
}

async function saveResults(userId, resumeId, text, pageCount, detections) {
  const resume = { id: resumeId };
  return prisma.$transaction(async (tx) => {
    await tx.resume.update({
      where: { id: resume.id },
      data: { extractedText: text.slice(0, MAX_STORED_TEXT), pageCount, status: 'PROCESSED' },
    });
    if (detections.length) {
      await tx.resumeSkillDetection.createMany({
        data: detections.map((d) => ({
          resumeId: resume.id, skillId: d.skillId, matchedTerm: d.matchedTerm.slice(0, 120),
          snippet: d.snippet?.slice(0, 300), occurrences: d.occurrences, confidence: d.confidence,
          implied: d.implied, impliedBy: d.impliedBy,
        })),
      });
    }

    // Merge into the student's skill profile without overriding their decisions:
    //   new skill        -> PENDING suggestion
    //   still PENDING    -> refresh evidence
    //   CONFIRMED/REJECTED -> leave untouched (the student already decided)
    const existing = await tx.studentSkill.findMany({
      where: { userId, skillId: { in: detections.map((d) => d.skillId) } },
      select: { skillId: true, status: true },
    });
    const statusOf = new Map(existing.map((s) => [s.skillId, s.status]));
    const fresh = detections.filter((d) => !statusOf.has(d.skillId));
    const pending = detections.filter((d) => statusOf.get(d.skillId) === 'PENDING');
    const evidence = (d) => (d.implied ? `Suggested because your resume mentions ${d.impliedBy}.` : d.snippet);

    if (fresh.length) {
      await tx.studentSkill.createMany({
        data: fresh.map((d) => ({
          userId, skillId: d.skillId, origin: 'RESUME', status: 'PENDING',
          confidence: d.confidence, evidence: evidence(d)?.slice(0, 300),
        })),
      });
    }
    for (const d of pending) {
      await tx.studentSkill.update({
        where: { userId_skillId: { userId, skillId: d.skillId } },
        data: { confidence: d.confidence, evidence: evidence(d)?.slice(0, 300) },
      });
    }
    return {
      newSuggestions: fresh.length,
      alreadyConfirmed: detections.filter((d) => statusOf.get(d.skillId) === 'CONFIRMED').length,
      previouslyRejected: detections.filter((d) => statusOf.get(d.skillId) === 'REJECTED').length,
    };
  });
}

function formatResume(r) {
  return {
    id: r.id,
    fileName: r.fileName,
    fileSizeBytes: r.fileSizeBytes,
    pageCount: r.pageCount,
    status: r.status,
    errorMessage: r.errorMessage,
    createdAt: r.createdAt,
    detections: r.detections?.map((d) => ({
      skillId: d.skillId, skillName: d.skill.name, category: d.skill.category, matchedTerm: d.matchedTerm,
      snippet: d.snippet, occurrences: d.occurrences, confidence: d.confidence, implied: d.implied, impliedBy: d.impliedBy,
    })),
  };
}

async function listResumes(userId) {
  const rows = await prisma.resume.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true, fileName: true, fileSizeBytes: true, pageCount: true, status: true, errorMessage: true, createdAt: true,
      _count: { select: { detections: true } },
    },
  });
  return rows.map(({ _count, ...r }) => ({ ...r, detectedCount: _count.detections }));
}

// Ownership is part of every query: another student's resume is simply "not found".
async function getResume(userId, id) {
  const resume = await prisma.resume.findFirst({
    where: { id, userId },
    include: {
      detections: { include: { skill: { select: { name: true, category: true } } }, orderBy: [{ confidence: 'desc' }] },
    },
  });
  if (!resume) throw notFound('Resume not found.');
  return formatResume(resume);
}

async function getResumeText(userId, id) {
  const resume = await prisma.resume.findFirst({ where: { id, userId }, select: { id: true, extractedText: true, status: true } });
  if (!resume) throw notFound('Resume not found.');
  return resume;
}

module.exports = { processUpload, listResumes, getResume, getResumeText, MESSAGES };
