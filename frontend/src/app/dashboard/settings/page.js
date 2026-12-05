'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/components/layout/AuthContext';
import { formatDate } from '@/lib/format';
import { Alert, Button, Card, CardBody, CardTitle, Field, LoadingBlock, PageHeader, inputClass } from '@/components/common/ui';

export default function SettingsPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function deleteAccount(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      // Password accounts confirm with their password; Google-only accounts confirm with DELETE.
      await api.del('/auth/account', user.hasPassword ? { password } : { confirm: confirmText });
      router.replace('/?deleted=1');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (!user) {
    return (
      <>
        <PageHeader title="Settings" />
        <LoadingBlock label="Loading account..." />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Settings" />
      <div className="space-y-6">
        <Card>
          <CardTitle>Account</CardTitle>
          <CardBody className="space-y-1 text-sm">
            <p><span className="text-pewter">Name:</span> <span className="font-medium text-ink">{user.name}</span></p>
            <p><span className="text-pewter">Email:</span> <span className="font-medium text-ink">{user.email}</span></p>
            <p>
              <span className="text-pewter">Sign-in:</span>{' '}
              {[user.hasPassword && 'Email and password', user.hasGoogle && 'Google'].filter(Boolean).join(' and ') || '-'}
            </p>
            <p><span className="text-pewter">Member since:</span> {formatDate(user.createdAt)}</p>
            <div className="pt-3">
              <Button variant="secondary" onClick={logout}>Log out</Button>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardTitle description="Permanently deletes your account, profile, resume text, skills, analyses, roadmaps and progress. This cannot be undone.">
            Delete account and data
          </CardTitle>
          <CardBody>
            <form onSubmit={deleteAccount} className="max-w-sm space-y-3">
              {user.hasPassword && (
                <Field label="Your password" htmlFor="del-password">
                  <input id="del-password" type="password" className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
                </Field>
              )}
              <Field label='Type "DELETE" to confirm' htmlFor="del-confirm">
                <input id="del-confirm" className={inputClass} value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
              </Field>
              {error && <Alert tone="error">{error}</Alert>}
              <Button type="submit" variant="danger" loading={busy} disabled={(user.hasPassword && !password) || confirmText !== 'DELETE'}>
                Delete my account permanently
              </Button>
            </form>
          </CardBody>
        </Card>
      </div>
    </>
  );
}
