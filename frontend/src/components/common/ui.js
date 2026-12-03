// Small shared UI kit (Tailwind). Class names are written out in full so Tailwind can find them.
import Link from 'next/link';
import { LoaderCircle, TriangleAlert, Info, CircleCheck, RefreshCw } from 'lucide-react';

const BADGE = {
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  amber: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  rose: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  slate: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
};
const BAR = {
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  slate: 'bg-slate-400',
  indigo: 'bg-indigo-500',
};
export const TEXT_TONE = {
  emerald: 'text-emerald-600',
  amber: 'text-amber-600',
  rose: 'text-rose-600',
  slate: 'text-slate-600',
  indigo: 'text-indigo-600',
};
const ALERT = {
  info: { box: 'bg-indigo-50 text-indigo-900 border-indigo-200', Icon: Info },
  success: { box: 'bg-emerald-50 text-emerald-900 border-emerald-200', Icon: CircleCheck },
  warning: { box: 'bg-amber-50 text-amber-900 border-amber-200', Icon: TriangleAlert },
  error: { box: 'bg-rose-50 text-rose-900 border-rose-200', Icon: TriangleAlert },
};
const BUTTON = {
  primary: 'bg-indigo-600 text-white hover:bg-indigo-500 disabled:bg-indigo-300',
  secondary: 'bg-white text-slate-800 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 disabled:text-slate-400',
  danger: 'bg-rose-600 text-white hover:bg-rose-500 disabled:bg-rose-300',
  ghost: 'text-slate-700 hover:bg-slate-100 disabled:text-slate-400',
};
const SIZE = { sm: 'px-2.5 py-1.5 text-xs', md: 'px-3.5 py-2 text-sm', lg: 'px-5 py-2.5 text-base' };

export function Button({ variant = 'primary', size = 'md', loading = false, href, className = '', children, disabled, ...props }) {
  const cls = `inline-flex items-center justify-center gap-1.5 rounded-lg font-medium shadow-sm transition-colors disabled:cursor-not-allowed ${BUTTON[variant]} ${SIZE[size]} ${className}`;
  if (href) {
    return (
      <Link href={href} className={cls} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <button className={cls} disabled={disabled || loading} {...props}>
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function Card({ className = '', children, ...props }) {
  return (
    <div className={`rounded-xl border border-slate-200 bg-white shadow-sm ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardBody({ className = '', children }) {
  return <div className={`p-5 ${className}`}>{children}</div>;
}

export function CardTitle({ children, action, description }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 px-5 py-4">
      <div>
        <h2 className="text-base font-semibold text-slate-900">{children}</h2>
        {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Badge({ tone = 'slate', children, className = '', title }) {
  return (
    <span title={title} className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${BADGE[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function ProgressBar({ value, tone = 'indigo', label, className = '' }) {
  const v = Math.max(0, Math.min(100, value || 0));
  return (
    <div className={className}>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-valuenow={Math.round(v)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div className={`h-full rounded-full ${BAR[tone]} transition-all`} style={{ width: `${v}%` }} />
      </div>
    </div>
  );
}

export function Spinner({ label = 'Loading...' }) {
  return (
    <div className="flex items-center gap-2 text-sm text-slate-500" role="status">
      <LoaderCircle className="size-4 animate-spin" aria-hidden />
      {label}
    </div>
  );
}

export function LoadingBlock({ label }) {
  return (
    <Card>
      <CardBody className="flex justify-center py-12">
        <Spinner label={label} />
      </CardBody>
    </Card>
  );
}

export function EmptyState({ icon: Icon = Info, title, children, action }) {
  return (
    <Card>
      <CardBody className="flex flex-col items-center gap-3 py-12 text-center">
        <span className="rounded-full bg-indigo-50 p-3 text-indigo-600">
          <Icon className="size-6" aria-hidden />
        </span>
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        {children && <div className="max-w-md text-sm text-slate-600">{children}</div>}
        {action}
      </CardBody>
    </Card>
  );
}

export function ErrorState({ error, onRetry, title = 'Something went wrong' }) {
  return (
    <Card>
      <CardBody className="flex flex-col items-center gap-3 py-10 text-center">
        <span className="rounded-full bg-rose-50 p-3 text-rose-600">
          <TriangleAlert className="size-6" aria-hidden />
        </span>
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        <p className="max-w-md text-sm text-slate-600">{error?.message || 'Please try again.'}</p>
        {onRetry && (
          <Button variant="secondary" onClick={onRetry}>
            <RefreshCw className="size-4" aria-hidden /> Try again
          </Button>
        )}
      </CardBody>
    </Card>
  );
}

export function Alert({ tone = 'info', title, children, className = '' }) {
  const { box, Icon } = ALERT[tone];
  return (
    <div className={`flex gap-3 rounded-lg border p-3 text-sm ${box} ${className}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={title ? 'mt-0.5' : ''}>{children}</div>}
      </div>
    </div>
  );
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {description && <p className="mt-1 max-w-3xl text-sm text-slate-600">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

// Base input style without a width, so selects can be sized separately (no conflicting w-* classes).
export const inputBase =
  'block rounded-lg border-0 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 aria-[invalid=true]:ring-rose-500';
export const inputClass = `${inputBase} w-full`;

export function Field({ label, htmlFor, error, hint, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-slate-700">
          {label}
        </label>
      )}
      {children}
      {hint && !error && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

export function StatCard({ label, value, sub, icon: Icon, tone = 'indigo', href }) {
  const inner = (
    <CardBody className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
        {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
      </div>
      {Icon && (
        <span className={`rounded-lg bg-slate-50 p-2 ${TEXT_TONE[tone]}`}>
          <Icon className="size-5" aria-hidden />
        </span>
      )}
    </CardBody>
  );
  return href ? (
    <Link href={href} className="block rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-indigo-300">
      {inner}
    </Link>
  ) : (
    <Card>{inner}</Card>
  );
}
