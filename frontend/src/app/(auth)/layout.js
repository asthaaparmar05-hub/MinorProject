import Link from 'next/link';

export default function AuthLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <span className="grid size-9 place-items-center rounded-lg bg-indigo-600 font-black text-white">N</span>
        <span className="text-xl font-bold tracking-tight text-slate-900">
          NoCap<span className="text-indigo-600">Skills</span>
        </span>
      </Link>
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm">{children}</div>
    </div>
  );
}
