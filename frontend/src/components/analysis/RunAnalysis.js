'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Target } from 'lucide-react';
import { api } from '@/lib/api';
import { Alert, Button, Card, CardBody, inputClass } from '@/components/common/ui';

/** Lets the student pick a target role (or ask for the best match) and run a new analysis. */
export default function RunAnalysis({ roles, defaultRoleId = '', compact = false }) {
  const router = useRouter();
  const [roleId, setRoleId] = useState(defaultRoleId);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState(null);

  async function run() {
    setRunning(true);
    setError(null);
    try {
      const res = await api.post('/analysis', roleId ? { targetRoleId: roleId } : {});
      router.push(`/dashboard/analysis?id=${res.data.analysis.id}`);
    } catch (err) {
      setError(err);
      setRunning(false);
    }
  }

  return (
    <Card className={compact ? '' : 'border-indigo-200'}>
      <CardBody className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="target-role" className="mb-1 block text-sm font-medium text-slate-700">
              Target role
            </label>
            <select id="target-role" className={inputClass} value={roleId} onChange={(e) => setRoleId(e.target.value)}>
              <option value="">Recommend my best current match</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          <Button onClick={run} loading={running}>
            <Target className="size-4" aria-hidden /> Run new analysis
          </Button>
        </div>
        <p className="text-xs text-slate-500">
          Every run is saved as a snapshot, so earlier results stay available for comparison. Only confirmed skills are used.
        </p>
        {error && (
          <Alert tone={error.status === 422 ? 'warning' : 'error'}>
            {error.message}{' '}
            {error.status === 422 && (
              <Link href="/dashboard/skills" className="font-semibold underline">
                Go to My Skills
              </Link>
            )}
          </Alert>
        )}
      </CardBody>
    </Card>
  );
}
