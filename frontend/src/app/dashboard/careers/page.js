'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Briefcase, Star } from 'lucide-react';
import { api } from '@/lib/api';
import { useApi } from '@/hooks/useApi';
import { fitTone, formatDate, pct } from '@/lib/format';
import { Alert, Badge, Button, Card, CardBody, EmptyState, ErrorState, LoadingBlock, PageHeader, ProgressBar, TEXT_TONE } from '@/components/common/ui';

function MatchCard({ match, analysisId, isTarget }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const tone = fitTone(match.fitScore);

  async function setAsTarget() {
    setBusy(true);
    setError(null);
    try {
      const res = await api.post('/analysis', { targetRoleId: match.roleId });
      router.push(`/dashboard/analysis?id=${res.data.analysis.id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Card className={isTarget ? 'border-indigo-300' : ''}>
      <CardBody className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-100 text-sm font-bold text-slate-600">
              {match.rank}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-slate-900">{match.roleName}</h2>
                {isTarget && <Badge tone="indigo">Target</Badge>}
                {match.isPreferred && (
                  <Badge tone="emerald" title="You listed this role in your preferences. Preferences do not change the score.">
                    <Star className="size-3" aria-hidden /> Preferred
                  </Badge>
                )}
              </div>
              <p className="text-sm text-slate-600">{match.summary}</p>
            </div>
          </div>
          <div className="text-right">
            <p className={`text-2xl font-bold ${TEXT_TONE[tone]}`}>{pct(match.fitScore)}</p>
            <p className="text-xs text-slate-500">current fit</p>
          </div>
        </div>
        <ProgressBar value={match.fitScore} tone={tone} label={`${match.roleName} fit`} />
        <div className="flex flex-wrap gap-2 text-xs">
          <Badge tone="emerald">{match.counts.met} met</Badge>
          <Badge tone="amber">{match.counts.partial} need improvement</Badge>
          <Badge tone="rose">{match.counts.missing} missing</Badge>
        </div>
        <div>
          <p className="text-sm font-medium text-slate-800">Why this score?</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-600">
            {match.explanation.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" size="sm" href={`/dashboard/analysis?id=${analysisId}&role=${match.roleId}`}>
            See skill gaps
          </Button>
          {!isTarget && (
            <Button size="sm" loading={busy} onClick={setAsTarget}>
              Make this my target
            </Button>
          )}
        </div>
        {error && <Alert tone="error">{error}</Alert>}
      </CardBody>
    </Card>
  );
}

export default function CareersPage() {
  const { data, error, loading, reload } = useApi('/analysis/latest');

  const header = (
    <PageHeader
      title="Career Matches"
      description="Every supported role ranked by how well your confirmed skills cover its requirements today. These are explainable recommendations, not predictions of your future career."
    />
  );

  if (error) return <>{header}<ErrorState error={error} onRetry={reload} /></>;
  if (loading && !data) return <>{header}<LoadingBlock label="Loading matches..." /></>;

  const analysis = data.analysis;
  if (!analysis) {
    return (
      <>
        {header}
        <EmptyState icon={Briefcase} title="No career matches yet" action={<Button href="/dashboard/analysis">Run an analysis</Button>}>
          Run a skill-gap analysis and every role will be ranked with reasons.
        </EmptyState>
      </>
    );
  }

  return (
    <>
      {header}
      <p className="mb-4 text-sm text-slate-500">
        From your analysis on {formatDate(analysis.createdAt, true)}, using {analysis.skillsConsidered} confirmed skills. Ranked by
        fit score; ties are broken by overall proficiency, then by name.
      </p>
      <div className="space-y-4">
        {analysis.matches.map((m) => (
          <MatchCard key={m.roleId} match={m} analysisId={analysis.id} isTarget={m.roleId === analysis.targetRole.id} />
        ))}
      </div>
    </>
  );
}
