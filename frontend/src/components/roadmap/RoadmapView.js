'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ExternalLink, Map, FolderKanban } from 'lucide-react';
import { api } from '@/lib/api';
import { useApi } from '@/hooks/useApi';
import { IMPORTANCE, PRIORITY, TASK_STATUS, formatDate } from '@/lib/format';
import { Alert, Badge, Button, Card, CardBody, CardTitle, EmptyState, ErrorState, LoadingBlock, PageHeader, ProgressBar, inputBase } from '@/components/common/ui';

function TaskItem({ task, onStatus, busy }) {
  const done = task.status === 'COMPLETED';
  return (
    <li className={`rounded-xl border p-4 ${done ? 'border-emerald-200 bg-emerald-50/40' : 'border-slate-200 bg-white'}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${done ? 'bg-emerald-500 text-white' : 'bg-indigo-50 text-indigo-700'}`}>
            {task.sequence}
          </span>
          <div className="min-w-0">
            <h3 className={`font-semibold ${done ? 'text-slate-500 line-through' : 'text-slate-900'}`}>{task.title}</h3>
            <div className="mt-1 flex flex-wrap gap-1.5">
              <Badge tone={PRIORITY[task.priority].tone}>{PRIORITY[task.priority].label}</Badge>
              <Badge tone={IMPORTANCE[task.importance].tone}>{IMPORTANCE[task.importance].label}</Badge>
              <Badge tone="slate">
                {task.currentLabel} {'->'} {task.targetLabel}
              </Badge>
            </div>
          </div>
        </div>
        <select
          aria-label={`Status of ${task.title}`}
          className={`${inputBase} w-auto py-1.5`}
          value={task.status}
          disabled={busy}
          onChange={(e) => onStatus(task, e.target.value)}
        >
          {Object.entries(TASK_STATUS).map(([value, { label }]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>
      <p className="mt-3 text-sm text-slate-700">{task.description}</p>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {task.resourceUrl && (
          <a href={task.resourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-500">
            <ExternalLink className="size-4" aria-hidden /> {task.resourceTitle}
          </a>
        )}
        {task.suggestedProject && (
          <Link href="/dashboard/projects" className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-indigo-600">
            <FolderKanban className="size-4" aria-hidden /> Project: {task.suggestedProject.title}
          </Link>
        )}
      </div>
      {task.orderReason && <p className="mt-2 text-xs text-slate-500">Why here: {task.orderReason}</p>}
    </li>
  );
}

function Roadmap({ roadmap, onChange }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  async function setStatus(task, status) {
    setBusy(true);
    setNotice(null);
    try {
      const res = await api.patch(`/roadmap/tasks/${task.id}`, { status });
      onChange(res.data.roadmap);
      if (status === 'COMPLETED') {
        setNotice({
          tone: 'success',
          text: `Nice work on ${task.skillName}. When you feel your level has improved, update it on My Skills and run a new analysis to see the change.`,
        });
      }
    } catch (err) {
      setNotice({ tone: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  const p = roadmap.progress;
  return (
    <div className="space-y-6">
      <Card>
        <CardBody className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{roadmap.title}</h2>
              <p className="text-sm text-slate-500">
                From the analysis on {formatDate(roadmap.analysis.createdAt, true)}. Ordered by priority: importance x gap, with
                prerequisites first.
              </p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-extrabold text-emerald-600">{p.completionPercent}%</p>
              <p className="text-xs text-slate-500">{p.completed} of {p.total} tasks complete</p>
            </div>
          </div>
          <ProgressBar value={p.completionPercent} tone="emerald" label="Roadmap completion" />
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge tone="emerald">{p.completed} completed</Badge>
            <Badge tone="indigo">{p.inProgress} in progress</Badge>
            <Badge tone="slate">{p.notStarted} not started</Badge>
          </div>
        </CardBody>
      </Card>

      {notice && <Alert tone={notice.tone}>{notice.text} {notice.tone === 'success' && <Link href="/dashboard/skills" className="font-semibold underline">Update my skills</Link>}</Alert>}

      <ol className="space-y-3">
        {roadmap.tasks.map((t) => (
          <TaskItem key={t.id} task={t} onStatus={setStatus} busy={busy} />
        ))}
      </ol>

      {roadmap.projects.length > 0 && (
        <Card>
          <CardTitle action={<Link href="/dashboard/projects" className="text-sm font-medium text-indigo-600">See details</Link>}>
            Projects for this roadmap
          </CardTitle>
          <CardBody>
            <ul className="space-y-2 text-sm">
              {roadmap.projects.map((proj) => (
                <li key={proj.id}>
                  <span className="font-medium text-slate-900">{proj.title}</span>{' '}
                  <span className="text-slate-500">{proj.reason}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

export default function RoadmapView() {
  const router = useRouter();
  const params = useSearchParams();
  const list = useApi('/roadmap');
  const selectedId = params.get('id') || list.data?.roadmaps[0]?.id || null;
  const detail = useApi(selectedId ? `/roadmap/${selectedId}` : null);

  const header = (
    <PageHeader
      title="Learning Roadmap"
      description="Your priority gaps turned into ordered learning tasks, each with a curated resource and a practice project."
      actions={
        list.data?.roadmaps.length > 1 && (
          <select
            aria-label="Choose a roadmap"
            className={`${inputBase} w-auto`}
            value={selectedId || ''}
            onChange={(e) => router.push(`/dashboard/roadmap?id=${e.target.value}`)}
          >
            {list.data.roadmaps.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}, {formatDate(r.createdAt)} ({r.progress.completionPercent}%)
              </option>
            ))}
          </select>
        )
      }
    />
  );

  const error = list.error || detail.error;
  if (error) return <>{header}<ErrorState error={error} onRetry={() => { list.reload(); detail.reload(); }} /></>;
  if (!list.data) return <>{header}<LoadingBlock label="Loading roadmap..." /></>;
  if (!list.data.roadmaps.length) {
    return (
      <>
        {header}
        <EmptyState icon={Map} title="No roadmap yet" action={<Button href="/dashboard/analysis">Go to Skill Gap Analysis</Button>}>
          Run an analysis for your target role, then choose Generate learning roadmap.
        </EmptyState>
      </>
    );
  }
  if (!detail.data) return <>{header}<LoadingBlock label="Loading roadmap..." /></>;

  return (
    <>
      {header}
      <Roadmap
        key={detail.data.roadmap.id}
        roadmap={detail.data.roadmap}
        onChange={(roadmap) => {
          detail.setData({ roadmap });
          list.reload();
        }}
      />
    </>
  );
}
