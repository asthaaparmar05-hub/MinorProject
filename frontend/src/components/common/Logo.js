import Link from 'next/link';

/** Square "N" mark. `inverse` draws a white tile with a dark N, for dark backgrounds. */
export function LogoMark({ className = 'size-7', inverse = false }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <rect width="28" height="28" rx="5" fill={inverse ? '#ffffff' : '#171a20'} />
      <path
        d="M9 19.5V8.5l10 11V8.5"
        fill="none"
        stroke={inverse ? '#171a20' : '#ffffff'}
        strokeWidth="2.4"
        strokeLinecap="square"
      />
    </svg>
  );
}

/** Spaced-letter wordmark, in the style of the reference system's nav wordmark. */
export function Wordmark({ className = '' }) {
  return <span className={`text-[13px] font-medium uppercase tracking-[0.32em] ${className}`}>NoCapSkills</span>;
}

export default function Logo({ href = '/', onClick, tone = 'dark', withMark = true, className = '' }) {
  const light = tone === 'light';
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`inline-flex items-center gap-2.5 ${light ? 'text-white' : 'text-ink'} ${className}`}
      aria-label="NoCapSkills home"
    >
      {withMark && <LogoMark className="size-7" inverse={light} />}
      <Wordmark />
    </Link>
  );
}
