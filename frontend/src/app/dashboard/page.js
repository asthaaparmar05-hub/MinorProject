'use client';

import Link from 'next/link';
import { User, ListChecks, Target, Map, ArrowRight, CircleCheck, Circle } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { useAuth } from '@/components/layout/AuthContext';
import { Card, CardBody, CardTitle, ErrorState, LoadingBlock, PageHeader, ProgressBar, StatCard, Badge } from '@/components/common/ui';
import { fitTone, formatDate, pct } from '@/lib/format';

function nextSteps(p) {
  const latest = p.analyses[0];
  return [
    { done: p.profile.completeness >= 60, label: 'Complete your profile', href: '/dashboard/profile' },
    { done: p.resumes.processed > 0 || p.skills.confirmed > 0, label: 'Upload your resume (or add skills manually)', href: '/dashboard/resume' },
    { done: p.skills.pending === 0 && p.skills.confirmed > 0, label: p.skills.pending ? `Review ${p.skills.pending} detected skill${p.skills.pending > 1 ? 's' : ''}` : 'Confirm your skills and levels', href: '/dashboard/skills' },
    { done: Boolean(latest), label: 'Run a skill-gap analysis', href: '/dashboard/analysis' },
    { done: Boolean(latest?.roadmapId), label: 'Generate your learning roadmap', href: '/dashboard/analysis' },
    { done: p.tasks.total > 0 && p.tasks.completed === p.tasks.total, label: 'Work through your roadmap tasks', href: '/dashboard/roadmap' },
  ];
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, error, loading, reload } = useApi('/progress');

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <LoadingBlock label="Loading your summary..." />;

  const latest = data.analyses[0];
  const steps = nextSteps(data);
  const nextStep = steps.find((s) => !s.done);

  return (
    <>
      <PageHeader
        title={user ? `Hi, ${user.name.split(' ')[0]}` : 'Dashboard'}
        description="Your skills, career matches and learning progress at a glance."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Profile completeness" value={`${data.profile.completeness}%`} icon={User} href="/dashboard/profile" sub={data.profile.exists ? 'Academic details and preferences' : 'Not started yet'} />
        <StatCard label="Confirmed skills" value={data.skills.confirmed} icon={ListChecks} tone="emerald" href="/dashboard/skills" sub={data.skills.pending ? `${data.skills.pending} waiting for review` : 'Nothing waiting for review'} />
        <StatCard
          label="Latest target-role fit"
          value={latest ? pct(latest.targetFitScore) : '-'}
          icon={Target}
          tone={latest ? fitTone(latest.targetFitScore) : 'slate'}
          href="/dashboard/analysis"
          sub={latest ? `${latest.targetRole.name}, ${formatDate(latest.createdAt)}` : 'No analysis yet'}
        />
        <StatCard
          label="Roadmap completion"
          value={data.tasks.total ? `${data.tasks.completionPercent}%` : '-'}
          icon={Map}
          tone="indigo"
          href="/dashboard/roadmap"
          sub={data.tasks.total ? `${data.tasks.completed} of ${data.tasks.total} tasks done` : 'No roadmap yet'}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardTitle description="Follow these in order for the full workflow.">Next steps</CardTitle>
          <CardBody>
            <ol className="space-y-3">
              {steps.map((s) => (
                <li key={s.label}>
                  <Link href={s.href} className="group flex items-center gap-3 text-sm">
                    {s.done ? (
                      <CircleCheck className="size-5 shrink-0 text-emerald-500" aria-label="Done" />
                    ) : (
                      <Circle className={`size-5 shrink-0 ${s === nextStep ? 'text-indigo-500' : 'text-slate-300'}`} aria-label="To do" />
                    )}
                    <span className={s.done ? 'text-slate-400 line-through' : s === nextStep ? 'font-semibold text-slate-900 group-hover:text-indigo-600' : 'text-slate-700 group-hover:text-indigo-600'}>
                      {s.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </CardBody>
        </Card>

        <Card className="lg:col-span-3">
          <CardTitle
            description={latest ? `From your analysis on ${formatDate(latest.createdAt, true)}` : undefined}
            action={latest && <Link href="/dashboard/careers" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">All matches</Link>}
          >
            Top career matches
          </CardTitle>
          <CardBody>
            {latest ? (
              <ul className="space-y-4">
                {latest.roleScores.slice(0, 4).map((r) => (
                  <li key={r.roleId}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-800">
                        {r.roleName} {r.roleId === latest.targetRole.id && <Badge tone="indigo" className="ml-1">Target</Badge>}
                      </span>
                      <span className="font-semibold text-slate-700">{pct(r.fitScore)}</span>
                    </div>
                    <ProgressBar value={r.fitScore} tone={fitTone(r.fitScore)} label={`${r.roleName} fit`} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-6 text-center text-sm text-slate-600">
                Run your first analysis to see how your skills compare with each role.
                <div className="mt-3">
                  <Link href="/dashboard/analysis" className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-500">
                    Go to Skill Gap Analysis <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      {data.currentRoadmap && (
        <Card className="mt-6">
          <CardTitle action={<Link href="/dashboard/roadmap" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">Open roadmap</Link>}>
            {data.currentRoadmap.title}
          </CardTitle>
          <CardBody>
            <div className="mb-2 flex justify-between text-sm text-slate-600">
              <span>
                {data.currentRoadmap.progress.completed} completed, {data.currentRoadmap.progress.inProgress} in progress,{' '}
                {data.currentRoadmap.progress.notStarted} not started
              </span>
              <span className="font-semibold">{data.currentRoadmap.progress.completionPercent}%</span>
            </div>
            <ProgressBar value={data.currentRoadmap.progress.completionPercent} tone="emerald" label="Roadmap completion" />
          </CardBody>
        </Card>
      )}
    </>
  );
}
