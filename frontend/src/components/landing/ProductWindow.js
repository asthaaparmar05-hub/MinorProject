// Static, illustrative product shot for the landing hero (no data fetching).
// Numbers follow the real formula: fit = Σ w·min(s,r) / Σ w·r = 33 / 39 = 85%.
import { FileText, CircleCheck, CircleDashed, Target, Map, FolderKanban, Check, X } from 'lucide-react';

const GAPS = [
  { skill: 'JavaScript', imp: 'High', req: 3, cur: 3, status: 'Met' },
  { skill: 'React', imp: 'High', req: 2, cur: 3, status: 'Met' },
  { skill: 'HTML and CSS', imp: 'High', req: 2, cur: 2, status: 'Met' },
  { skill: 'TypeScript', imp: 'Medium', req: 2, cur: 1, status: 'Needs improvement' },
  { skill: 'Software testing', imp: 'Medium', req: 2, cur: 0, status: 'Missing', pointer: 'Highest-impact gap goes first' },
  { skill: 'Git', imp: 'Medium', req: 2, cur: 2, status: 'Met' },
];
const LEVEL = ['None', 'Basic', 'Intermediate', 'Strong'];
const STATUS_CLS = {
  Met: 'bg-emerald-50 text-emerald-800',
  'Needs improvement': 'bg-amber-50 text-amber-800',
  Missing: 'bg-rose-50 text-rose-700',
};

const LOG = [
  { done: true, text: 'Extracted text from your PDF' },
  { done: true, text: 'Found 14 skills, each with the matching text as evidence' },
  { done: true, text: 'Mapped "ReactJS" and "React.js" to React' },
  { done: true, text: '12 skills confirmed, levels set by you' },
  { done: false, text: '2 skills waiting for you to confirm', pointer: 'You confirm every skill' },
];

/**
 * A labelled pointer, like a live cursor, that calls out one part of the screen.
 * Place it inside a `relative` element. The arrow tip is the pointer's top-left corner
 * (top-right when `flip`), and the label hangs below it.
 */
function Pointer({ label, flip = false, className = '' }) {
  return (
    <div
      className={`pointer-events-none absolute z-10 hidden items-start md:flex ${flip ? 'flex-row-reverse' : ''} ${className}`}
      aria-hidden
    >
      <svg viewBox="0 0 16 16" className={`size-4 shrink-0 text-accent ${flip ? '-scale-x-100' : ''}`}>
        <path d="M1 1l13 5.5-5.6 1.7L6.2 14z" fill="currentColor" />
      </svg>
      <span className="mt-3.5 whitespace-nowrap rounded bg-accent px-2 py-1 text-[11px] font-medium text-white">{label}</span>
    </div>
  );
}

function LevelBar({ req, cur }) {
  return (
    <div className="relative h-1.5 w-16 rounded-full bg-cloud sm:w-32">
      <div className="absolute inset-y-0 left-0 rounded-full bg-silver" style={{ width: `${(req / 3) * 100}%` }} />
      <div className="absolute inset-y-0 left-0 rounded-full bg-ink" style={{ width: `${(Math.min(cur, 3) / 3) * 100}%` }} />
    </div>
  );
}

export default function ProductWindow() {
  return (
    <div className="relative overflow-hidden rounded-card border border-cloud bg-white text-left">
      {/* Toolbar */}
      <div className="flex h-12 items-center justify-between gap-3 border-b border-cloud px-3 sm:px-4">
        <div className="flex items-center gap-1 text-[12px] font-medium">
          <span className="inline-flex items-center gap-1.5 rounded bg-ash px-2.5 py-1.5 text-ink">
            <Target className="size-3.5" aria-hidden /> Gap analysis
          </span>
          <span className="hidden items-center gap-1.5 px-2.5 py-1.5 text-pewter sm:inline-flex">
            <Map className="size-3.5" aria-hidden /> Roadmap
          </span>
          <span className="hidden items-center gap-1.5 px-2.5 py-1.5 text-pewter sm:inline-flex">
            <FolderKanban className="size-3.5" aria-hidden /> Projects
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden text-[12px] text-pewter md:inline">Target role: Frontend Developer</span>
          <span className="grid size-7 place-items-center rounded-full bg-ink text-[11px] font-medium text-white">P</span>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[290px_minmax(0,1fr)]">
        {/* Left: resume run log */}
        <aside className="hidden border-r border-cloud p-4 md:block">
          <p className="flex items-center gap-2 text-[13px] font-medium text-ink">
            <FileText className="size-4 text-pewter" aria-hidden /> priya-web-dev.pdf
          </p>
          <ol className="mt-4 space-y-3">
            {LOG.map((l) => (
              <li key={l.text} className="flex gap-2 text-[12px] leading-snug text-graphite">
                {l.done ? (
                  <CircleCheck className="mt-px size-3.5 shrink-0 text-emerald-600" aria-hidden />
                ) : (
                  <CircleDashed className="mt-px size-3.5 shrink-0 text-accent" aria-hidden />
                )}
                <span className={l.done ? '' : 'relative font-medium text-ink'}>
                  {l.text}
                  {l.pointer && <Pointer label={l.pointer} className="left-[70%] top-3" />}
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-5 rounded bg-ash p-3">
            <p className="text-[11px] font-medium uppercase tracking-wider text-pewter">Evidence</p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-graphite">
              &ldquo;Built a responsive storefront in <mark className="rounded-sm bg-accent-soft px-0.5 text-accent">React</mark> with{' '}
              <mark className="rounded-sm bg-accent-soft px-0.5 text-accent">Tailwind</mark> and a{' '}
              <mark className="rounded-sm bg-accent-soft px-0.5 text-accent">Node.js</mark> API.&rdquo;
            </p>
          </div>

          <p className="mt-5 text-[11px] font-medium uppercase tracking-wider text-pewter">Confirm detected skills</p>
          <ul className="mt-2 space-y-1.5">
            {[
              ['TypeScript', 'Basic'],
              ['Redux', 'Basic'],
            ].map(([s, lvl]) => (
              <li key={s} className="flex items-center justify-between rounded border border-cloud px-2.5 py-1.5 text-[12px]">
                <span className="text-ink">
                  {s} <span className="text-pewter">· {lvl}</span>
                </span>
                <span className="flex gap-1">
                  <span className="grid size-5 place-items-center rounded bg-ink text-white">
                    <Check className="size-3" aria-hidden />
                  </span>
                  <span className="grid size-5 place-items-center rounded bg-ash text-pewter">
                    <X className="size-3" aria-hidden />
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </aside>

        {/* Right: analysis */}
        <section className="relative bg-white p-4 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[12px] text-pewter">Target role</p>
              <p className="mt-0.5 text-[17px] font-medium text-ink">Frontend Developer</p>
            </div>
            <div className="relative text-right">
              <Pointer flip label="Every score is explained" className="right-full top-5 mr-1" />
              <p className="font-display text-[40px] font-medium leading-none text-ink">85%</p>
              <p className="mt-1 text-[12px] text-pewter">role fit, weighted by importance</p>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-[12px] sm:min-w-[420px]">
              <thead>
                <tr className="text-left text-pewter">
                  <th className="pb-2 font-normal">Skill</th>
                  <th className="hidden pb-2 font-normal sm:table-cell">Importance</th>
                  <th className="pb-2 font-normal">You vs required</th>
                  <th className="pb-2 text-right font-normal">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cloud">
                {GAPS.map((g) => (
                  <tr key={g.skill}>
                    <td className="py-2.5 pr-3 font-medium text-ink">{g.skill}</td>
                    <td className="hidden py-2.5 pr-3 text-graphite sm:table-cell">{g.imp}</td>
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-2">
                        <LevelBar req={g.req} cur={g.cur} />
                        <span className="hidden text-pewter lg:inline">
                          {LEVEL[g.cur]} / {LEVEL[g.req]}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 text-right">
                      <span className={`relative inline-block rounded px-1.5 py-0.5 text-[11px] font-medium ${STATUS_CLS[g.status]}`}>
                        {g.status}
                        {g.pointer && <Pointer flip label={g.pointer} className="right-full top-3 mr-0.5" />}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 rounded bg-ash p-3 text-[12px]">
            <p className="font-medium text-ink">Next in your roadmap</p>
            <ol className="mt-1.5 grid gap-1 text-graphite sm:grid-cols-2">
              <li>1. Software testing basics, with a practice project</li>
              <li>2. TypeScript for React components</li>
            </ol>
          </div>
        </section>
      </div>
    </div>
  );
}
