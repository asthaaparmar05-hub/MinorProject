import { Suspense } from 'react';
import AuthForm from '@/components/forms/AuthForm';
import { Spinner } from '@/components/common/ui';

export const metadata = { title: 'Create account' };

export default function RegisterPage() {
  return (
    <>
      <h1 className="font-display text-[28px] font-medium leading-tight text-ink">Create your account</h1>
      <p className="mb-8 mt-2 text-[15px] text-graphite">Free for students. Takes under a minute.</p>
      <Suspense fallback={<Spinner />}>
        <AuthForm mode="register" />
      </Suspense>
    </>
  );
}
