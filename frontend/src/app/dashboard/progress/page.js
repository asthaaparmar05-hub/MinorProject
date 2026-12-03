'use client';

import Link from 'next/link';
import { ChartLine } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { fitTone, formatDate, pct } from '@/lib/format';
import { Badge, Button, Card, CardBody, CardTitle, EmptyState, ErrorState, LoadingBlock, PageHeader, ProgressBar, StatCard, TEXT_TONE } from '@/components/common/ui';
import { FitTrendChart, TaskStatusChart } from '@/components/progress/ProgressCharts';

export default function ProgressPage() {
  const { data, error, loading, reload } = useApi('/progress');
  const header = (
    <PageHeader
      title="Progress Tracking"
      description="Calculated from your saved task statuses and analysis snapshots. Earlier analyses are never overwritten."
    />
  );

  if (error) return <>{header}<ErrorState error={error} onRetry={reload} /></>;
  if (loading && !data) return <>{header}<LoadingBlock label="Loading progress..." /></>;
  if (!data.analyses.length && !data.roadmaps.length) {
    return (
      <>
        {header}
        <EmptyState icon={ChartLine} title="Nothing to track yet" action={<Button href="/dashboard/analysis">Run your first analysis</Button>}>
          Progress appears here once you have an analysis and a roadmap.
        </EmptyState>
      </>
    );
  }

  const t = data.tasks;
  return (
    <>
      {header}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total tasks" value={t.total} />
        <StatCard label="Completed" value={t.completed} tone="emerald" />
        <StatCard label="In progress" value={t.inProgress} tone="indigo" />
        <StatCard label="Completion" value={`${t.completionPercent}%`} tone="emerald" sub="Across all your roadmaps" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle>Task status</CardTitle>
          <CardBody>{t.total ? <TaskStatusChart tasks={t} /> : <p className="text-sm text-slate-500">No roadmap tasks yet.</p>}</CardBody>
        </Card>
        <Card>
          <CardTitle description={data.trend ? `Your fit for ${data.trend.roleName} in each analysis` : undefined}>Fit over time</CardTitle>
          <CardBody>
            {data.trend && data.trend.points.length > 1 ? (
              <FitTrendChart points={data.trend.points} />
            ) : (
              <p className="text-sm text-slate-500">
                Run another analysis after updating your skills to see how your fit changes over time.
              </p>
            )}
          </CardBody>
        </Card>
      </div>

      {data.roadmaps.length > 0 && (
        <Card className="mt-6">
          <CardTitle>Roadmaps</CardTitle>
          <CardBody>
            <ul className="space-y-4">
              {data.roadmaps.map((r) => (
                <li key={r.id}>
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <Link href={`/dashboard/roadmap?id=${r.id}`} className="font-medium text-slate-900 hover:text-indigo-600">
                      {r.title}
                    </Link>
                    <span className="text-slate-500">
                      {r.progress.completed}/{r.progress.total} tasks, {formatDate(r.createdAt)}
                    </span>
                  </div>
                  <ProgressBar value={r.progress.completionPercent} tone="emerald" label={`${r.title} completion`} />
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      )}

      <Card className="mt-6">
        <CardTitle description="Every analysis is a saved snapshot. Open one to see exactly what it said at the time.">Analysis history</CardTitle>
        <CardBody className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="py-2 pr-4 font-medium">Date</th>
                <th className="py-2 pr-4 font-medium">Target role</th>
                <th className="py-2 pr-4 font-medium">Fit</th>
                <th className="py-2 pr-4 font-medium">Top match</th>
                <th className="py-2 pr-4 font-medium">Skills used</th>
                <th className="py-2 font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.analyses.map((a) => (
                <tr key={a.id}>
                  <td className="py-2.5 pr-4 text-slate-600">{formatDate(a.createdAt, true)}</td>
                  <td className="py-2.5 pr-4 font-medium text-slate-900">
                    {a.targetRole.name} {!a.targetChosen && <Badge tone="slate">auto</Badge>}
                  </td>
                  <td className={`py-2.5 pr-4 font-semibold ${TEXT_TONE[fitTone(a.targetFitScore)]}`}>{pct(a.targetFitScore)}</td>
                  <td className="py-2.5 pr-4 text-slate-600">{a.topMatch ? `${a.topMatch.roleName} (${pct(a.topMatch.fitScore)})` : '-'}</td>
                  <td className="py-2.5 pr-4 text-slate-600">{a.skillsConsidered}</td>
                  <td className="py-2.5 text-right">
                    <Link href={`/dashboard/analysis?id=${a.id}`} className="font-medium text-indigo-600 hover:text-indigo-500">
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardBody>
      </Card>
    </>
  );
}
