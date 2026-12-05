// Small shared UI kit (Tailwind). Class names are written out in full so Tailwind can find them.
// Styling follows the Tesla-inspired system: 4px radii, no shadows, weights 400/500,
// one blue (accent) for actions, greys for everything else. Status tones (emerald/amber/rose)
// are kept muted because the gap analysis needs met / needs-improvement / missing to be readable.
import Link from 'next/link';
import { LoaderCircle, TriangleAlert, Info, CircleCheck, RefreshCw } from 'lucide-react';

const BADGE = {
  emerald: 'bg-emerald-50 text-emerald-800',
  amber: 'bg-amber-50 text-amber-800',
  rose: 'bg-rose-50 text-rose-700',
  slate: 'bg-ash text-graphite',
  // "indigo" is the neutral emphasis tone (Target, In progress). Blue stays reserved for actions.
  indigo: 'bg-ink text-white',
};
const BAR = {
  emerald: 'bg-emerald-600',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  slate: 'bg-fog',
  indigo: 'bg-ink',
};
export const TEXT_TONE = {
  emerald: 'text-emerald-700',
  amber: 'text-amber-700',
  rose: 'text-rose-600',
  slate: 'text-pewter',
  indigo: 'text-ink',
};
const ALERT = {
  info: { box: 'bg-ash text-graphite', Icon: Info },
  success: { box: 'bg-emerald-50 text-emerald-900', Icon: CircleCheck },
  warning: { box: 'bg-amber-50 text-amber-900', Icon: TriangleAlert },
  error: { box: 'bg-rose-50 text-rose-900', Icon: TriangleAlert },
};
const BUTTON = {
  primary: 'bg-accent text-white hover:bg-accent-hover disabled:bg-accent/40',
  secondary: 'bg-ash text-ink hover:bg-cloud disabled:text-fog',
  danger: 'bg-rose-600 text-white hover:bg-rose-700 disabled:bg-rose-300',
  ghost: 'text-graphite hover:bg-ash hover:text-ink disabled:text-fog',
};
const SIZE = {
  sm: 'min-h-8 px-3 text-xs',
  md: 'min-h-10 px-4 text-sm',
  lg: 'min-h-12 px-6 text-sm',
};

export function Button({ variant = 'primary', size = 'md', loading = false, href, className = '', children, disabled, ...props }) {
  const cls = `inline-flex items-center justify-center gap-1.5 rounded font-medium transition-colors disabled:cursor-not-allowed ${BUTTON[variant]} ${SIZE[size]} ${className}`;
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
    <div className={`rounded-card border border-cloud bg-white ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardBody({ className = '', children }) {
  return <div className={`p-5 sm:p-6 ${className}`}>{children}</div>;
}

export function CardTitle({ children, action, description }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-cloud px-5 py-4 sm:px-6">
      <div>
        <h2 className="text-[17px] font-medium leading-tight text-ink">{children}</h2>
        {description && <p className="mt-1 text-sm text-pewter">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Badge({ tone = 'slate', children, className = '', title }) {
  return (
    <span title={title} className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium ${BADGE[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function ProgressBar({ value, tone = 'indigo', label, className = '' }) {
  const v = Math.max(0, Math.min(100, value || 0));
  return (
    <div className={className}>
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-cloud"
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
    <div className="flex items-center gap-2 text-sm text-pewter" role="status">
      <LoaderCircle className="size-4 animate-spin" aria-hidden />
      {label}
    </div>
  );
}

export function LoadingBlock({ label }) {
  return (
    <Card>
      <CardBody className="flex justify-center py-14">
        <Spinner label={label} />
      </CardBody>
    </Card>
  );
}

export function EmptyState({ icon: Icon = Info, title, children, action }) {
  return (
    <Card>
      <CardBody className="flex flex-col items-center gap-3 py-14 text-center">
        <span className="rounded-full bg-ash p-3 text-ink">
          <Icon className="size-6" aria-hidden />
        </span>
        <h3 className="text-[17px] font-medium text-ink">{title}</h3>
        {children && <div className="max-w-md text-sm text-graphite">{children}</div>}
        {action}
      </CardBody>
    </Card>
  );
}

export function ErrorState({ error, onRetry, title = 'Something went wrong' }) {
  return (
    <Card>
      <CardBody className="flex flex-col items-center gap-3 py-12 text-center">
        <span className="rounded-full bg-rose-50 p-3 text-rose-600">
          <TriangleAlert className="size-6" aria-hidden />
        </span>
        <h3 className="text-[17px] font-medium text-ink">{title}</h3>
        <p className="max-w-md text-sm text-graphite">{error?.message || 'Please try again.'}</p>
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
    <div className={`flex gap-3 rounded p-3 text-sm ${box} ${className}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>
        {title && <p className="font-medium">{title}</p>}
        {children && <div className={title ? 'mt-0.5' : ''}>{children}</div>}
      </div>
    </div>
  );
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-[28px] font-medium leading-tight text-ink">{title}</h1>
        {description && <p className="mt-1.5 max-w-3xl text-sm text-graphite">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

// Base input style without a width, so selects can be sized separately (no conflicting w-* classes).
export const inputBase =
  'block min-h-10 rounded border-0 bg-ash px-3 py-2 text-sm text-ink ring-1 ring-inset ring-transparent transition-colors placeholder:text-fog hover:ring-silver focus:bg-white focus:ring-2 focus:ring-inset focus:ring-accent aria-[invalid=true]:ring-rose-500';
export const inputClass = `${inputBase} w-full`;

export function Field({ label, htmlFor, error, hint, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-ink">
          {label}
        </label>
      )}
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-pewter">{hint}</p>}
      {error && <p className="mt-1.5 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

export function StatCard({ label, value, sub, icon: Icon, tone = 'indigo', href }) {
  const inner = (
    <CardBody className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm text-pewter">{label}</p>
        <p className="mt-2 font-display text-[28px] font-medium leading-none text-ink">{value}</p>
        {sub && <p className="mt-2 text-xs text-pewter">{sub}</p>}
      </div>
      {Icon && <Icon className={`size-5 ${TEXT_TONE[tone]}`} aria-hidden />}
    </CardBody>
  );
  return href ? (
    <Link href={href} className="block rounded-card border border-cloud bg-white transition-colors hover:border-silver hover:bg-ash/40">
      {inner}
    </Link>
  ) : (
    <Card>{inner}</Card>
  );
}
