import { Suspense } from 'react';
import AuthForm from '@/components/forms/AuthForm';
import { Spinner } from '@/components/common/ui';

export const metadata = { title: 'Log in' };

export default function LoginPage() {
  return (
    <>
      <h1 className="font-display text-[28px] font-medium leading-tight text-ink">Welcome back</h1>
      <p className="mb-8 mt-2 text-[15px] text-graphite">Log in to continue with your skill analysis.</p>
      <Suspense fallback={<Spinner />}>
        <AuthForm mode="login" />
      </Suspense>
    </>
  );
}
