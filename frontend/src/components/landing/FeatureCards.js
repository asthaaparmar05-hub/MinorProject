// Landing "category cards": large surfaces with a label top-left and a product fragment as the image.
// All numbers are illustrative and say so on the page.

function Tile({ dark = false, label, text, className = '', children }) {
  return (
    <article
      className={`flex min-h-[340px] flex-col overflow-hidden rounded-card p-6 sm:p-8 ${dark ? 'bg-ink text-white' : 'bg-ash text-ink'} ${className}`}
    >
      <h3 className="text-base font-medium">{label}</h3>
      <p className={`mt-1 max-w-sm text-sm ${dark ? 'text-silver' : 'text-pewter'}`}>{text}</p>
      <div className="mt-8 flex flex-1 items-end">{children}</div>
    </article>
  );
}

const ROLES = [
  ['Frontend Developer', 85],
  ['Full Stack Developer', 71],
  ['Software Developer', 66],
  ['Backend Developer', 52],
  ['Data Analyst', 31],
];

export function RoleRanking() {
  return (
    <ul className="w-full space-y-3.5">
      {ROLES.map(([name, fit], i) => (
        <li key={name} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 text-sm">
          <span className={i === 0 ? 'text-white' : 'text-silver'}>{name}</span>
          <span className="text-right font-medium tabular-nums text-white">{fit}%</span>
          <span className="col-span-2 h-1 rounded-full bg-white/10">
            <span className={`block h-full rounded-full ${i === 0 ? 'bg-accent' : 'bg-white/45'}`} style={{ width: `${fit}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

export function ConfirmChips() {
  const chips = [
    ['Python', 'Confirmed · Strong', true],
    ['SQL', 'Confirmed · Intermediate', true],
    ['Pandas', 'Detected · confirm?', false],
    ['Statistics', 'Detected · confirm?', false],
  ];
  return (
    <ul className="w-full space-y-2">
      {chips.map(([skill, state, ok]) => (
        <li key={skill} className="flex items-center justify-between rounded bg-white px-3 py-2.5 text-sm">
          <span className="font-medium text-ink">{skill}</span>
          <span className={ok ? 'text-pewter' : 'font-medium text-accent'}>{state}</span>
        </li>
      ))}
    </ul>
  );
}

function EvidenceSnippet() {
  const hl = 'rounded-sm bg-accent-soft px-0.5 text-accent';
  return (
    <div className="w-full rounded bg-white p-4 text-sm leading-relaxed text-graphite">
      <p className="text-xs font-medium uppercase tracking-wider text-pewter">From your resume</p>
      <p className="mt-2">
        &ldquo;Cleaned survey data in <mark className={hl}>Pandas</mark>, ran <mark className={hl}>hypothesis testing</mark>, and
        built a dashboard in <mark className={hl}>Power BI</mark>.&rdquo;
      </p>
      <p className="mt-3 text-xs text-pewter">&ldquo;hypothesis testing&rdquo; counts as evidence of Statistics, at lower confidence.</p>
    </div>
  );
}

const TASKS = [
  ['SQL joins and aggregation', 'Prerequisite', 'done'],
  ['Statistics for analysis', 'High priority', 'now'],
  ['Power BI dashboards', 'Medium priority', 'next'],
  ['Portfolio project: sales insights', 'Project', 'next'],
];

export function RoadmapSteps() {
  return (
    <ol className="w-full space-y-0">
      {TASKS.map(([title, tag, state], i) => (
        <li key={title} className="relative flex gap-4 pb-5 last:pb-0">
          {i < TASKS.length - 1 && <span className="absolute left-[11px] top-6 h-[calc(100%-24px)] w-px bg-white/15" aria-hidden />}
          <span
            className={`grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-medium ${
              state === 'done' ? 'bg-white text-ink' : state === 'now' ? 'bg-accent text-white' : 'bg-white/10 text-silver'
            }`}
          >
            {i + 1}
          </span>
          <div className="flex flex-1 flex-wrap items-baseline justify-between gap-2 text-sm">
            <span className={state === 'next' ? 'text-silver' : 'text-white'}>{title}</span>
            <span className="text-xs text-fog">{tag}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function FeatureCards() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Tile
        dark
        className="lg:col-span-2"
        label="Every role, ranked with reasons"
        text="All ten roles are scored the same way. Open any one to see which requirements you meet and which you don't."
      >
        <RoleRanking />
      </Tile>
      <Tile label="Detected is not confirmed" text="Skills found in your resume only count after you confirm them and set your own level.">
        <ConfirmChips />
      </Tile>
      <Tile label="Evidence you can see" text="Each detected skill keeps the exact text it came from, so you can check it.">
        <EvidenceSnippet />
      </Tile>
      <Tile
        dark
        className="lg:col-span-2"
        label="A roadmap in the right order"
        text="Gaps become tasks, sorted by importance × gap, with prerequisites scheduled first and a curated resource for each."
      >
        <RoadmapSteps />
      </Tile>
    </div>
  );
}
