'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Map, Target } from 'lucide-react';
import { api } from '@/lib/api';
import { useApi } from '@/hooks/useApi';
import { fitTone, formatDate, pct } from '@/lib/format';
import { Alert, Badge, Button, Card, CardBody, CardTitle, EmptyState, ErrorState, LoadingBlock, PageHeader, ProgressBar, TEXT_TONE, inputBase } from '@/components/common/ui';
import GapChart from './GapChart';
import GapList from './GapList';
import RunAnalysis from './RunAnalysis';

function FormulaPanel({ analysis }) {
  const role = analysis.viewingRole;
  return (
    <details className="group rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
      <summary className="cursor-pointer font-medium text-slate-800">How is this score calculated?</summary>
      <div className="mt-3 space-y-2 text-slate-700">
        <p>
          Each requirement has a weight (High = 3, Medium = 2, Low = 1) and a required level (1 Basic to 3 Strong). Your
          level comes only from skills you confirmed (0 to 3).
        </p>
        <p className="rounded bg-white p-2 font-mono text-xs">
          Role fit = sum(weight x min(your level, required level)) / sum(weight x required level) x 100
        </p>
        <p>
          Meeting every requirement gives exactly 100%. Being Strong in one skill cannot hide a missing skill elsewhere.
          Alternative requirements (for example &quot;Java, C++ or Python&quot;) count once, using your best option.
        </p>
        <p>
          For reference, the synopsis&apos;s absolute proficiency index, sum(weight x your level) / (3 x sum(weight)) x 100,
          is <strong>{pct(role.proficiencyIndex)}</strong> for this role.
        </p>
        <p className="text-xs text-slate-500">
          Formula version {analysis.formulaVersion}. {analysis.skillsConsidered} confirmed skills were used. This is a
          transparent rule-based comparison with curated requirements, not a probability of being hired.
        </p>
      </div>
    </details>
  );
}

function RoadmapAction({ analysis }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const isTarget = analysis.viewingRole.roleId === analysis.targetRole.id;
  if (!isTarget) return null;
  if (analysis.roadmapId) {
    return (
      <Button href={`/dashboard/roadmap?id=${analysis.roadmapId}`} variant="secondary">
        <Map className="size-4" aria-hidden /> View learning roadmap
      </Button>
    );
  }
  const hasGaps = analysis.gaps.some((g) => g.gap > 0);
  return (
    <div className="flex flex-col items-end gap-2">
      <Button
        disabled={!hasGaps}
        loading={busy}
        title={hasGaps ? undefined : 'No gaps to plan for this role'}
        onClick={async () => {
          setBusy(true);
          setError(null);
          try {
            const res = await api.post('/roadmap/generate', { analysisId: analysis.id });
            router.push(`/dashboard/roadmap?id=${res.data.roadmap.id}`);
          } catch (err) {
            setError(err.message);
            setBusy(false);
          }
        }}
      >
        <Map className="size-4" aria-hidden /> Generate learning roadmap
      </Button>
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}

export default function AnalysisView() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get('id');
  const roleParam = params.get('role');
  const path = id ? `/analysis/${id}${roleParam ? `?roleId=${roleParam}` : ''}` : '/analysis/latest';
  const result = useApi(path);
  const roles = useApi('/roles');

  const header = (
    <PageHeader
      title="Skill Gap Analysis"
      description="Your confirmed skills compared with a role's requirements: what is met, what needs work, and what is missing."
    />
  );

  if (result.error || roles.error) {
    return (
      <>
        {header}
        <ErrorState error={result.error || roles.error} onRetry={() => { result.reload(); roles.reload(); }} />
      </>
    );
  }
  if (!result.data || !roles.data) {
    return (
      <>
        {header}
        <LoadingBlock label="Loading analysis..." />
      </>
    );
  }

  const analysis = result.data.analysis;
  if (!analysis) {
    return (
      <>
        {header}
        <div className="space-y-6">
          <RunAnalysis roles={roles.data.roles} />
          <EmptyState icon={Target} title="No analysis yet">
            Confirm your skills first, then choose a target role, or let NoCapSkills rank every role for you.
          </EmptyState>
        </div>
      </>
    );
  }

  const role = analysis.viewingRole;
  const tone = fitTone(role.fitScore);
  const isTarget = role.roleId === analysis.targetRole.id;

  return (
    <>
      {header}
      <div className="space-y-6">
        <RunAnalysis key={analysis.id} roles={roles.data.roles} defaultRoleId={analysis.targetChosen ? analysis.targetRole.id : ''} compact />

        <Card>
          <CardBody className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold text-slate-900">{role.roleName}</h2>
                  {isTarget ? (
                    <Badge tone="indigo">{analysis.targetChosen ? 'Your target role' : 'Top match (auto-selected)'}</Badge>
                  ) : (
                    <Badge tone="slate">Viewing another role from this analysis</Badge>
                  )}
                  {role.isPreferred && <Badge tone="emerald">In your preferences</Badge>}
                </div>
                <p className="mt-1 text-sm text-slate-600">{role.summary}</p>
                <p className="mt-1 text-xs text-slate-500">Analysis from {formatDate(analysis.createdAt, true)}</p>
              </div>
              <div className="text-right">
                <p className={`text-4xl font-extrabold ${TEXT_TONE[tone]}`}>{pct(role.fitScore)}</p>
                <p className="text-xs text-slate-500">current role fit</p>
              </div>
            </div>
            <ProgressBar value={role.fitScore} tone={tone} label="Role fit" />
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <Badge tone="emerald">{role.counts.met} met</Badge>
              <Badge tone="amber">{role.counts.partial} need improvement</Badge>
              <Badge tone="rose">{role.counts.missing} missing</Badge>
              <div className="ml-auto flex flex-wrap items-center gap-2">
                <label htmlFor="view-role" className="text-xs text-slate-500">View for</label>
                <select
                  id="view-role"
                  className={`${inputBase} w-auto py-1.5`}
                  value={role.roleId}
                  onChange={(e) => router.push(`/dashboard/analysis?id=${analysis.id}&role=${e.target.value}`)}
                >
                  {analysis.matches.map((m) => (
                    <option key={m.roleId} value={m.roleId}>
                      {m.rank}. {m.roleName} ({pct(m.fitScore)})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
              {role.explanation.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
            <FormulaPanel analysis={analysis} />
            <div className="flex flex-wrap justify-end gap-2">
              <Button href="/dashboard/careers" variant="ghost">Compare all roles</Button>
              <RoadmapAction analysis={analysis} />
            </div>
          </CardBody>
        </Card>

        {analysis.gaps.some((g) => g.currentState === 'DETECTED_UNCONFIRMED') && (
          <Alert tone="warning" title="Some required skills were detected in your resume but not confirmed">
            They count as None until you confirm them on <Link href="/dashboard/skills" className="font-semibold underline">My Skills</Link>. Then run a new analysis.
          </Alert>
        )}

        <div className="grid gap-6 lg:grid-cols-5">
          <Card className="lg:col-span-2">
            <CardTitle description="Grey: required level. Indigo: your confirmed level.">Current vs required</CardTitle>
            <CardBody>
              <GapChart gaps={analysis.gaps} />
            </CardBody>
          </Card>
          <Card className="lg:col-span-3">
            <CardTitle description="Every requirement, with the reason for its status.">Skill-by-skill breakdown</CardTitle>
            <CardBody>
              <GapList gaps={analysis.gaps} />
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  );
}
