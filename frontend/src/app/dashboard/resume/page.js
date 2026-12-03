'use client';

import { useRef, useState } from 'react';
import { Upload, FileText, ArrowRight, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import { useApi } from '@/hooks/useApi';
import { categoryLabel, formatDate } from '@/lib/format';
import { Alert, Badge, Button, Card, CardBody, CardTitle, ErrorState, LoadingBlock, PageHeader, Spinner } from '@/components/common/ui';

const MAX_MB = 5;

function confidenceTone(c) {
  if (c >= 0.85) return 'emerald';
  if (c >= 0.6) return 'amber';
  return 'slate';
}

function DetectionTable({ detections }) {
  if (!detections?.length) {
    return (
      <Alert tone="warning" title="No known skills were found in this resume">
        The resume was read, but none of its wording matched the skill catalogue. Add your skills manually on My Skills.
      </Alert>
    );
  }
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
            <th className="py-2 pr-4 font-medium">Skill</th>
            <th className="py-2 pr-4 font-medium">Matched text</th>
            <th className="py-2 pr-4 font-medium">Confidence</th>
            <th className="py-2 font-medium">Evidence</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {detections.map((d) => (
            <tr key={d.skillId} className="align-top">
              <td className="py-2.5 pr-4">
                <p className="font-medium text-slate-900">{d.skillName}</p>
                <p className="text-xs text-slate-500">{categoryLabel(d.category)}</p>
              </td>
              <td className="py-2.5 pr-4 text-slate-700">
                {d.implied ? <span className="text-slate-500">suggested by {d.impliedBy}</span> : <code className="rounded bg-slate-100 px-1">{d.matchedTerm}</code>}
                {d.occurrences > 1 && <span className="ml-1 text-xs text-slate-500">x{d.occurrences}</span>}
              </td>
              <td className="py-2.5 pr-4">
                <Badge tone={confidenceTone(d.confidence)}>{Math.round(d.confidence * 100)}%</Badge>
              </td>
              <td className="max-w-md py-2.5 text-xs text-slate-600">{d.implied ? 'Implied, not mentioned directly.' : d.snippet}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ResumeDetail({ id }) {
  const { data, error, loading } = useApi(`/resume/${id}`);
  if (error) return <Alert tone="error">{error.message}</Alert>;
  if (loading || !data) return <Spinner />;
  return <DetectionTable detections={data.resume.detections} />;
}

export default function ResumePage() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [localError, setLocalError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState(null);
  const [openId, setOpenId] = useState(null);
  const history = useApi('/resume');

  function pick(e) {
    const f = e.target.files?.[0];
    setResult(null);
    setFailure(null);
    if (!f) return setFile(null);
    if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') {
      setLocalError('Please choose a PDF file.');
      return setFile(null);
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      setLocalError(`This file is ${(f.size / 1024 / 1024).toFixed(1)} MB. The maximum is ${MAX_MB} MB.`);
      return setFile(null);
    }
    setLocalError('');
    setFile(f);
  }

  async function upload() {
    if (!file) return;
    setUploading(true);
    setFailure(null);
    const formData = new FormData();
    formData.append('resume', file);
    try {
      const res = await api.upload('/resume/upload', formData);
      setResult({ message: res.message, ...res.data });
      setFile(null);
      if (inputRef.current) inputRef.current.value = '';
    } catch (err) {
      setFailure(err.message);
    } finally {
      setUploading(false);
      history.reload();
    }
  }

  return (
    <>
      <PageHeader
        title="Resume Analysis"
        description="Upload your resume as a PDF. Detected skills are suggestions: you confirm each one and set your own level on My Skills."
      />

      <Card>
        <CardBody>
          <div className="flex flex-col items-center gap-3 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
            <span className="rounded-full bg-indigo-50 p-3 text-indigo-600">
              <Upload className="size-6" aria-hidden />
            </span>
            <div>
              <label htmlFor="resume-file" className="cursor-pointer font-semibold text-indigo-600 hover:text-indigo-500">
                Choose a PDF resume
              </label>
              <input id="resume-file" ref={inputRef} type="file" accept="application/pdf,.pdf" className="sr-only" onChange={pick} />
              <p className="mt-1 text-xs text-slate-500">Text-based PDF, up to {MAX_MB} MB. Scanned images cannot be read yet.</p>
            </div>
            {file && (
              <p className="flex items-center gap-2 text-sm text-slate-700">
                <FileText className="size-4" aria-hidden /> {file.name} ({(file.size / 1024).toFixed(0)} KB)
              </p>
            )}
            <Button onClick={upload} disabled={!file} loading={uploading}>
              {uploading ? 'Reading your resume...' : 'Upload and analyse'}
            </Button>
          </div>
          <div className="mt-4 space-y-3">
            {localError && <Alert tone="error">{localError}</Alert>}
            {failure && <Alert tone="error" title="We could not process this resume">{failure}</Alert>}
            <p className="text-xs text-slate-500">
              Privacy: only the extracted text is stored, linked to your account. The original PDF is not kept, and other
              students cannot see your resume.
            </p>
          </div>
        </CardBody>
      </Card>

      {result && (
        <Card className="mt-6">
          <CardTitle
            description={result.message}
            action={
              result.summary.detected > 0 && (
                <Button href="/dashboard/skills" size="sm">
                  Review and confirm <ArrowRight className="size-4" aria-hidden />
                </Button>
              )
            }
          >
            <span className="inline-flex items-center gap-2"><Sparkles className="size-4 text-indigo-600" aria-hidden /> Detected skills</span>
          </CardTitle>
          <CardBody className="space-y-4">
            {result.summary.detected > 0 && (
              <Alert tone="info">
                {result.summary.newSuggestions} new skill{result.summary.newSuggestions === 1 ? '' : 's'} added to your review list.
                {result.summary.alreadyConfirmed > 0 && ` ${result.summary.alreadyConfirmed} you had already confirmed were left unchanged.`}
                {result.summary.previouslyRejected > 0 && ` ${result.summary.previouslyRejected} you had rejected before were not re-added.`}
                {' '}A detection is only evidence that a skill is mentioned. It is not proof of proficiency.
              </Alert>
            )}
            <DetectionTable detections={result.resume.detections} />
          </CardBody>
        </Card>
      )}

      <Card className="mt-6">
        <CardTitle>Upload history</CardTitle>
        <CardBody>
          {history.error ? (
            <ErrorState error={history.error} onRetry={history.reload} />
          ) : !history.data ? (
            <Spinner />
          ) : !history.data.resumes.length ? (
            <p className="text-sm text-slate-500">No resumes uploaded yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {history.data.resumes.map((r) => (
                <li key={r.id} className="py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-slate-900">{r.fileName}</p>
                      <p className="text-xs text-slate-500">
                        {formatDate(r.createdAt, true)}
                        {r.pageCount ? `, ${r.pageCount} page${r.pageCount > 1 ? 's' : ''}` : ''}
                        {r.status === 'PROCESSED' ? `, ${r.detectedCount} skills detected` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={r.status === 'PROCESSED' ? 'emerald' : r.status === 'FAILED' ? 'rose' : 'amber'}>{r.status.toLowerCase()}</Badge>
                      {r.status === 'PROCESSED' && (
                        <Button variant="ghost" size="sm" onClick={() => setOpenId(openId === r.id ? null : r.id)} aria-expanded={openId === r.id}>
                          {openId === r.id ? 'Hide' : 'View'} detections
                        </Button>
                      )}
                    </div>
                  </div>
                  {r.status === 'FAILED' && r.errorMessage && <p className="mt-1 text-xs text-rose-600">{r.errorMessage}</p>}
                  {openId === r.id && <div className="mt-3"><ResumeDetail id={r.id} /></div>}
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </>
  );
}
