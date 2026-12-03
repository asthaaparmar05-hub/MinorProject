'use client';

import { ExternalLink, FolderKanban } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { DIFFICULTY } from '@/lib/format';
import { Badge, Button, Card, CardBody, EmptyState, ErrorState, LoadingBlock, PageHeader } from '@/components/common/ui';

function ProjectCard({ project }) {
  return (
    <Card>
      <CardBody className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-900">{project.title}</h2>
          <Badge tone={DIFFICULTY[project.difficulty].tone}>{DIFFICULTY[project.difficulty].label}</Badge>
        </div>
        <p className="text-sm font-medium text-indigo-700">{project.reason}</p>
        <p className="text-sm text-slate-700">{project.description}</p>
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Skills it develops</p>
          <div className="flex flex-wrap gap-1.5">
            {project.skills.map((s) => (
              <Badge key={s.id} tone={s.isGap ? 'indigo' : 'slate'} title={s.isGap ? 'One of your priority gaps' : undefined}>
                {s.name}
              </Badge>
            ))}
          </div>
          <p className="mt-1 text-xs text-slate-500">Highlighted skills are your current gaps.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Prerequisites</p>
            <ul className="list-disc pl-5 text-sm text-slate-700">
              {project.prerequisites.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          {project.resourceUrl && (
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Start here</p>
              <a href={project.resourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-500">
                <ExternalLink className="size-4" aria-hidden /> {project.resourceTitle || 'Resource'}
              </a>
            </div>
          )}
        </div>
        <details className="rounded-lg bg-slate-50 p-3 text-sm">
          <summary className="cursor-pointer font-medium text-slate-800">Suggested steps</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-slate-700">
            {project.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </details>
      </CardBody>
    </Card>
  );
}

export default function ProjectsPage() {
  const { data, error, loading, reload } = useApi('/projects/recommended');
  const header = (
    <PageHeader
      title="Project Recommendations"
      description="Practical projects chosen because they exercise your priority gaps. Higher-impact gaps (importance x gap) rank first."
    />
  );

  if (error) return <>{header}<ErrorState error={error} onRetry={reload} /></>;
  if (loading && !data) return <>{header}<LoadingBlock label="Loading projects..." /></>;
  if (!data.projects.length) {
    return (
      <>
        {header}
        <EmptyState icon={FolderKanban} title="No recommendations yet" action={<Button href="/dashboard/analysis">Run an analysis</Button>}>
          {data.source === 'none'
            ? 'Projects are matched to your skill gaps, so run an analysis first.'
            : 'You have no gaps for this role, so there is nothing to recommend. Try another target role.'}
        </EmptyState>
      </>
    );
  }

  return (
    <>
      {header}
      <p className="mb-4 text-sm text-slate-500">
        For your <strong>{data.roleName}</strong> {data.source === 'roadmap' ? 'roadmap' : 'analysis'}.
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {data.projects.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>
    </>
  );
}
