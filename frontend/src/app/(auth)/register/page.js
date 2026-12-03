import { Suspense } from 'react';
import AuthForm from '@/components/forms/AuthForm';
import { Spinner } from '@/components/common/ui';

export const metadata = { title: 'Create account' };

export default function RegisterPage() {
  return (
    <>
      <h1 className="mb-1 text-xl font-bold text-slate-900">Create your account</h1>
      <p className="mb-5 text-sm text-slate-600">Free for students. Takes under a minute.</p>
      <Suspense fallback={<Spinner />}>
        <AuthForm mode="register" />
      </Suspense>
    </>
  );
}
