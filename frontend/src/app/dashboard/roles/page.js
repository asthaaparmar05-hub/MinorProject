'use client';

import { useState } from 'react';
import { useApi } from '@/hooks/useApi';
import { IMPORTANCE, formatDate } from '@/lib/format';
import { Badge, Card, CardBody, ErrorState, LoadingBlock, PageHeader, Spinner } from '@/components/common/ui';

function RoleDetail({ id }) {
  const { data, error, loading } = useApi(`/roles/${id}`);
  if (error) return <p className="text-sm text-rose-600">{error.message}</p>;
  if (loading || !data) return <Spinner />;
  const role = data.role;
  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="py-2 pr-4 font-medium">Requirement</th>
              <th className="py-2 pr-4 font-medium">Importance (weight)</th>
              <th className="py-2 font-medium">Minimum level</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {role.requirements.map((r) => (
              <tr key={r.label}>
                <td className="py-2 pr-4">
                  <p className="font-medium text-slate-900">{r.label}</p>
                  {r.isGroup && <p className="text-xs text-slate-500">Any one of: {r.skills.map((s) => s.name).join(', ')}</p>}
                </td>
                <td className="py-2 pr-4">
                  <Badge tone={IMPORTANCE[r.importance].tone}>{IMPORTANCE[r.importance].short} ({r.weight})</Badge>
                </td>
                <td className="py-2 text-slate-700">{r.minimumLevelLabel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500">
        {role.sourceNotes} Last reviewed {formatDate(role.lastReviewedAt)}.
      </p>
    </div>
  );
}

export default function RolesPage() {
  const { data, error, loading, reload } = useApi('/roles');
  const [open, setOpen] = useState(null);
  const header = (
    <PageHeader
      title="Explore Roles"
      description="The curated role-skill knowledge base that every analysis is compared against."
    />
  );
  if (error) return <>{header}<ErrorState error={error} onRetry={reload} /></>;
  if (loading && !data) return <>{header}<LoadingBlock /></>;

  return (
    <>
      {header}
      <div className="grid gap-4 md:grid-cols-2">
        {data.roles.map((r) => (
          <Card key={r.id} className={open === r.id ? 'md:col-span-2' : ''}>
            <CardBody className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-semibold text-slate-900">{r.name}</h2>
                  <p className="text-xs text-slate-500">{r.category}, {r.requirementCount} requirements</p>
                </div>
                <button
                  type="button"
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                  aria-expanded={open === r.id}
                  onClick={() => setOpen(open === r.id ? null : r.id)}
                >
                  {open === r.id ? 'Hide requirements' : 'View requirements'}
                </button>
              </div>
              <p className="text-sm text-slate-600">{r.description}</p>
              {open === r.id && <RoleDetail id={r.id} />}
            </CardBody>
          </Card>
        ))}
      </div>
    </>
  );
}
