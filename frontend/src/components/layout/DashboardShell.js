'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, User, FileText, ListChecks, Target, Briefcase, Map, FolderKanban,
  ChartLine, Compass, Settings, LogOut, Menu, X,
} from 'lucide-react';
import { api, UNAUTHORIZED_EVENT } from '@/lib/api';
import { useApi } from '@/hooks/useApi';
import { AuthContext } from './AuthContext';
import { Spinner, ErrorState } from '@/components/common/ui';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/profile', label: 'My Profile', icon: User },
  { href: '/dashboard/resume', label: 'Resume Analysis', icon: FileText },
  { href: '/dashboard/skills', label: 'My Skills', icon: ListChecks },
  { href: '/dashboard/analysis', label: 'Skill Gap Analysis', icon: Target },
  { href: '/dashboard/careers', label: 'Career Matches', icon: Briefcase },
  { href: '/dashboard/roadmap', label: 'Learning Roadmap', icon: Map },
  { href: '/dashboard/projects', label: 'Project Recommendations', icon: FolderKanban },
  { href: '/dashboard/progress', label: 'Progress Tracking', icon: ChartLine },
  { href: '/dashboard/roles', label: 'Explore Roles', icon: Compass },
];

function NavLinks({ pathname, onNavigate }) {
  return (
    <ul className="space-y-0.5">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href === '/dashboard' ? pathname === href : pathname.startsWith(href);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Sidebar({ pathname, onNavigate, onLogout }) {
  return (
    <div className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-2 px-4 py-5" onClick={onNavigate}>
        <span className="grid size-8 place-items-center rounded-lg bg-indigo-600 text-sm font-black text-white">N</span>
        <span className="text-lg font-bold tracking-tight text-slate-900">
          NoCap<span className="text-indigo-600">Skills</span>
        </span>
      </Link>
      <nav className="flex-1 overflow-y-auto px-3" aria-label="Main">
        <NavLinks pathname={pathname} onNavigate={onNavigate} />
      </nav>
      <div className="space-y-0.5 border-t border-slate-200 p-3">
        <Link
          href="/dashboard/settings"
          onClick={onNavigate}
          className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium ${
            pathname.startsWith('/dashboard/settings') ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Settings className="size-4" aria-hidden /> Settings
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          <LogOut className="size-4" aria-hidden /> Logout
        </button>
      </div>
    </div>
  );
}

export default function DashboardShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data, error, reload } = useApi('/auth/me');

  // Any 401 from any page sends the student back to login.
  useEffect(() => {
    const onUnauthorized = () => router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [router, pathname]);

  useEffect(() => {
    if (error?.status === 401) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [error, router, pathname]);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      router.replace('/login');
    }
  }, [router]);

  const auth = useMemo(() => ({ user: data?.user || null, reloadUser: reload, logout }), [data, reload, logout]);

  // The shell always renders {children} (required for Next.js instant-navigation validation).
  // Pages show their own loading states; user details fill in when /auth/me resolves.
  const user = data?.user;

  return (
    <AuthContext.Provider value={auth}>
      <div className="flex min-h-screen">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white lg:block">
          <Sidebar pathname={pathname} onLogout={logout} />
        </aside>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
            <button type="button" className="absolute inset-0 bg-slate-900/40" aria-label="Close menu" onClick={() => setMobileOpen(false)} />
            <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl">
              <button
                type="button"
                className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
              <Sidebar pathname={pathname} onNavigate={() => setMobileOpen(false)} onLogout={logout} />
            </aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
            <button
              type="button"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </button>
            <p className="hidden text-sm text-slate-500 lg:block">Identify the gap. Prioritise the gap. Build the skill.</p>
            {user ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </div>
                <span className="grid size-9 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700" aria-hidden>
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
              </div>
            ) : (
              <Spinner label="Loading account..." />
            )}
          </header>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
            {error && error.status !== 401 && (
              <div className="mb-6">
                <ErrorState error={error} onRetry={reload} title="Could not load your account" />
              </div>
            )}
            {children}
          </main>
          <footer className="px-6 pb-6 text-center text-xs text-slate-400">
            Results are rule-based comparisons with curated role requirements. They are guidance, not a prediction of
            future careers or hiring outcomes.
          </footer>
        </div>
      </div>
    </AuthContext.Provider>
  );
}
