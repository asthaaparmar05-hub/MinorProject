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
import Logo from '@/components/common/Logo';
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

const itemClass = (active) =>
  `flex items-center gap-3 rounded px-3 py-2 text-sm font-medium transition-colors ${
    active ? 'bg-ash text-ink' : 'text-pewter hover:bg-ash hover:text-ink'
  }`;

function NavLinks({ pathname, onNavigate }) {
  return (
    <ul className="space-y-0.5">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href === '/dashboard' ? pathname === href : pathname.startsWith(href);
        return (
          <li key={href}>
            <Link href={href} onClick={onNavigate} aria-current={active ? 'page' : undefined} className={itemClass(active)}>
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
      <div className="px-5 pb-6 pt-6">
        <Logo onClick={onNavigate} />
      </div>
      <nav className="flex-1 overflow-y-auto px-3" aria-label="Main">
        <NavLinks pathname={pathname} onNavigate={onNavigate} />
      </nav>
      <div className="space-y-0.5 border-t border-cloud p-3">
        <Link
          href="/dashboard/settings"
          onClick={onNavigate}
          aria-current={pathname.startsWith('/dashboard/settings') ? 'page' : undefined}
          className={itemClass(pathname.startsWith('/dashboard/settings'))}
        >
          <Settings className="size-4" aria-hidden /> Settings
        </Link>
        <button type="button" onClick={onLogout} className={`w-full ${itemClass(false)}`}>
          <LogOut className="size-4" aria-hidden /> Log out
        </button>
      </div>
    </div>
  );
}

function Avatar({ user }) {
  const [failed, setFailed] = useState(false);
  if (user.avatarUrl && !failed) {
    return (
      // Google profile photos are on an external host; a plain img avoids next/image remote config.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.avatarUrl}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="size-9 rounded-full object-cover"
      />
    );
  }
  return (
    <span className="grid size-9 place-items-center rounded-full bg-ink text-sm font-medium text-white" aria-hidden>
      {user.name.slice(0, 1).toUpperCase()}
    </span>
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
      <div className="flex min-h-screen bg-white">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-cloud bg-white lg:block">
          <Sidebar pathname={pathname} onLogout={logout} />
        </aside>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
            <button type="button" className="absolute inset-0 bg-[rgba(128,128,128,0.65)]" aria-label="Close menu" onClick={() => setMobileOpen(false)} />
            <aside className="absolute inset-y-0 left-0 w-72 bg-white">
              <button
                type="button"
                className="absolute right-3 top-5 rounded p-1.5 text-pewter transition-colors hover:bg-ash hover:text-ink"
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
          <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 bg-white/75 px-4 backdrop-blur-md sm:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="rounded p-1.5 text-ink transition-colors hover:bg-ash lg:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
              >
                <Menu className="size-5" />
              </button>
              <Logo className="lg:hidden" />
              <p className="hidden text-sm text-pewter lg:block">Identify the gap. Prioritise the gap. Build the skill.</p>
            </div>
            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden text-right sm:block">
                  <p className="text-sm font-medium text-ink">{user.name}</p>
                  <p className="text-xs text-pewter">{user.email}</p>
                </div>
                <Avatar user={user} />
              </div>
            ) : (
              <Spinner label="Loading account..." />
            )}
          </header>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-10 pt-6 sm:px-8">
            {error && error.status !== 401 && (
              <div className="mb-6">
                <ErrorState error={error} onRetry={reload} title="Could not load your account" />
              </div>
            )}
            {children}
          </main>
          <footer className="px-6 pb-8 text-center text-xs text-fog">
            Results are rule-based comparisons with curated role requirements. They are guidance, not a prediction of
            future careers or hiring outcomes.
          </footer>
        </div>
      </div>
    </AuthContext.Provider>
  );
}
