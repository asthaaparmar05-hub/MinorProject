import { Suspense } from 'react';
import AuthForm from '@/components/forms/AuthForm';
import { Spinner } from '@/components/common/ui';

export const metadata = { title: 'Log in' };

export default function LoginPage() {
  return (
    <>
      <h1 className="mb-1 text-xl font-bold text-slate-900">Welcome back</h1>
      <p className="mb-5 text-sm text-slate-600">Log in to continue with your skill analysis.</p>
      <Suspense fallback={<Spinner />}>
        <AuthForm mode="login" />
      </Suspense>
    </>
  );
}
