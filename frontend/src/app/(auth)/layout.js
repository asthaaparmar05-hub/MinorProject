import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Logo from '@/components/common/Logo';
import AuthShowcase from '@/components/layout/AuthShowcase';

// Split layout: form on the left, product showcase on the right (hidden below lg).
export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <div className="flex flex-col px-4 py-6 sm:px-10">
        <div className="mx-auto flex w-full max-w-[400px] items-center justify-between">
          <Logo />
          <Link href="/" className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-sm text-pewter transition-colors hover:bg-ash hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden /> Back
          </Link>
        </div>
        <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-12">{children}</main>
        <p className="mx-auto w-full max-w-[400px] text-center text-xs leading-relaxed text-pewter">
          Your resume PDF is read in memory and never stored. You can delete your account and all of its data at any time.
        </p>
      </div>
      <div className="hidden p-4 lg:block">
        <AuthShowcase />
      </div>
    </div>
  );
}
