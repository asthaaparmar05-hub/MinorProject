import Link from 'next/link';
import { ArrowRight, Check, Minus, Plus } from 'lucide-react';
import Logo from '@/components/common/Logo';
import ProductWindow from '@/components/landing/ProductWindow';
import FeatureCards from '@/components/landing/FeatureCards';

const NAV = [
  { href: '#how', label: 'How it works' },
  { href: '#features', label: 'Features' },
  { href: '#method', label: 'Method' },
  { href: '#faq', label: 'FAQ' },
];

// Real numbers from the curated catalogue (backend/prisma/data, README).
const STATS = [
  ['96', 'skills in the catalogue'],
  ['413', 'aliases and related terms'],
  ['10', 'career roles, each weighted'],
  ['21', 'practical projects'],
];

const STEPS = [
  ['Add your resume', 'Upload a PDF and fill in your academic details, interests and preferred roles. The PDF is read in memory and not stored.'],
  ['Confirm your skills', 'Detected skills arrive with the text they came from. Confirm each one and set your own level, or add skills by hand.'],
  ['See every gap', 'Your levels are compared with each role: met, needs improvement, or missing, with the reason for each.'],
  ['Follow the roadmap', 'Priority gaps become ordered tasks with a resource and a project. Track progress across analyses.'],
];

const IS = [
  'A clear picture of which skills you have, which are missing, and what to learn first',
  'Scores you can check by hand, with a documented formula',
  'You stay in control: detected skills only count after you confirm them',
];
const IS_NOT = [
  'A prediction of your future career or salary',
  'A recruitment or candidate-selection system',
  'A replacement for a career counsellor or mentor',
];

const FAQ = [
  [
    'What happens to my resume?',
    'The PDF is processed in memory and never written to disk. The extracted text is saved with your account so you can re-run an analysis. You can delete your account and all of its data from Settings at any time.',
  ],
  [
    'Which roles are covered?',
    'Data Analyst, Data Scientist, Machine Learning Engineer, Frontend Developer, Backend Developer, Full Stack Developer, Software Developer, Cloud Engineer, Business Intelligence Analyst and Data Engineer. Requirements are a curated baseline with a last-reviewed date, not live job-market data.',
  ],
  [
    'How accurate is skill detection?',
    'Detection matches your resume against a curated catalogue of skills and their variants. It misses skills phrased in ways the catalogue does not know, which is why every detected skill waits for you to confirm it. A detection is evidence of a mention, never proof of skill.',
  ],
  [
    'My resume is a scanned image. Will it work?',
    'Not yet. Image-only PDFs cannot be read and you will get a clear message. You can still add your skills by hand and run the full analysis.',
  ],
  [
    'Can I sign in with Google?',
    'Yes. Use "Continue with Google" on the log-in page, or create an account with your email and a password.',
  ],
];

function NavCta() {
  return (
    <div className="flex items-center justify-end gap-1">
      <Link href="/login" className="hidden min-h-8 items-center rounded px-4 text-sm font-medium text-ink transition-colors hover:bg-ash sm:inline-flex">
        Log in
      </Link>
      <Link href="/register" className="inline-flex min-h-8 items-center rounded bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover">
        Get started
      </Link>
    </div>
  );
}

function SectionHeading({ eyebrow, title, text, dark = false, center = false }) {
  return (
    <div className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      {eyebrow && <p className={`text-sm font-medium ${dark ? 'text-silver' : 'text-pewter'}`}>{eyebrow}</p>}
      <h2 className={`mt-2 font-display text-[28px] font-medium leading-tight sm:text-[34px] ${dark ? 'text-white' : 'text-ink'}`}>{title}</h2>
      {text && <p className={`mt-3 text-[17px] leading-relaxed ${dark ? 'text-silver' : 'text-graphite'}`}>{text}</p>}
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-graphite">
      {/* Announcement bar */}
      <div className="bg-ink px-4 py-2.5 text-center text-[13px] text-silver">
        <span className="text-white">Free for students.</span> Your resume PDF is read in memory and never stored.{' '}
        <a href="#how" className="font-medium text-[#8fb0ff] underline-offset-4 transition-colors hover:text-white hover:underline">
          See how it works
        </a>
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-40 bg-white/75 backdrop-blur-md">
        <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto] items-center px-4 sm:px-8 md:grid-cols-[1fr_auto_1fr]">
          <nav aria-label="Sections" className="hidden items-center md:flex">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="inline-flex min-h-8 items-center rounded px-4 text-sm font-medium text-ink transition-colors hover:bg-ash">
                {n.label}
              </a>
            ))}
          </nav>
          <Logo />
          <NavCta />
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="px-4 pt-16 text-center sm:px-8 sm:pt-24">
          <p className="text-sm font-medium text-pewter">Skill-gap analysis and career guidance for students</p>
          <h1 className="mx-auto mt-4 max-w-3xl text-balance font-display text-[30px] font-medium leading-[1.2] text-ink sm:text-[40px]">
            Know exactly which skills to build next, and why.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-graphite">
            NoCapSkills reads your resume, compares your skills with ten technology and data roles, explains every match and
            gap, and turns the gaps that matter most into a learning roadmap.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded bg-accent px-6 text-sm font-medium text-white transition-colors hover:bg-accent-hover sm:w-[220px]"
            >
              Get started, it&apos;s free <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-10 w-full items-center justify-center rounded bg-ash px-6 text-sm font-medium text-ink transition-colors hover:bg-cloud sm:w-[220px]"
            >
              Log in
            </Link>
          </div>
          <p className="mt-4 text-xs text-pewter">Works with any PDF resume that has selectable text. Or add skills by hand.</p>
        </section>

        {/* Product shot on a split white / carbon band */}
        <section aria-label="Product preview" className="mt-14 bg-[linear-gradient(to_bottom,#ffffff_55%,#171a20_55%)] px-4 sm:mt-16 sm:px-8">
          <div className="mx-auto max-w-6xl">
            <ProductWindow />
          </div>
        </section>

        {/* Stats on carbon */}
        <section aria-label="Catalogue" className="bg-ink px-4 pb-20 pt-6 sm:px-8">
          <p className="mx-auto max-w-6xl text-center text-xs text-fog">Illustrative example using a sample resume.</p>
          <dl className="mx-auto mt-14 grid max-w-6xl grid-cols-2 gap-y-10 sm:grid-cols-4">
            {STATS.map(([n, label]) => (
              <div key={label} className="text-center">
                <dt className="sr-only">{label}</dt>
                <dd className="font-display text-[34px] font-medium leading-none text-white sm:text-[40px]">{n}</dd>
                <dd className="mt-2 text-sm text-silver">{label}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* How it works */}
        <section id="how" className="scroll-mt-16 px-4 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-6xl">
            <SectionHeading eyebrow="How it works" title="From resume to plan in four steps." text="One connected workflow. Nothing counts until you have checked it." />
            <ol className="mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="border-t border-ink pt-5">
                  <p className="text-sm tabular-nums text-pewter">0{i + 1}</p>
                  <h3 className="mt-3 text-[17px] font-medium text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-graphite">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-16 px-4 pb-24 sm:px-8 sm:pb-32">
          <div className="mx-auto max-w-6xl">
            <SectionHeading eyebrow="Features" title="Built to be checked, not trusted blindly." />
            <div className="mt-12">
              <FeatureCards />
            </div>
          </div>
        </section>

        {/* Method */}
        <section id="method" className="scroll-mt-16 bg-ash px-4 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div>
              <SectionHeading
                eyebrow="Method"
                title="Scores you can check by hand."
                text="Role fit measures how much of a role's requirement you cover. Each skill is weighted by importance (High 3, Medium 2, Low 1), and being strong in one skill cannot hide a missing one."
              />
              <ul className="mt-8 space-y-3 text-sm text-graphite">
                <li className="flex gap-3"><Check className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden /> Levels: None 0, Basic 1, Intermediate 2, Strong 3</li>
                <li className="flex gap-3"><Check className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden /> Gap of 1 needs improvement; 2 or more is high priority</li>
                <li className="flex gap-3"><Check className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden /> Old analyses are kept, so you can see your progress</li>
              </ul>
            </div>

            <div className="rounded-card bg-white p-6 sm:p-8">
              <p className="text-sm font-medium text-ink">Role fit</p>
              <div className="mt-4 flex items-center gap-3 font-mono text-[13px] text-ink sm:text-sm">
                <div className="text-center">
                  <p className="pb-2">Σ weight × min(your level, required)</p>
                  <p className="border-t border-ink pt-2">Σ weight × required level</p>
                </div>
                <p>× 100</p>
              </div>

              <p className="mt-8 text-sm font-medium text-ink">Worked example: a data role</p>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[360px] text-sm">
                  <thead>
                    <tr className="text-left text-pewter">
                      <th className="pb-2 font-normal">Skill</th>
                      <th className="pb-2 text-right font-normal">Weight</th>
                      <th className="pb-2 text-right font-normal">Required</th>
                      <th className="pb-2 text-right font-normal">You</th>
                      <th className="pb-2 text-right font-normal">Counts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cloud tabular-nums text-graphite">
                    {[
                      ['Python', 3, 3, 3, '9 / 9'],
                      ['SQL', 3, 2, 3, '6 / 6'],
                      ['Statistics', 2, 2, 1, '2 / 4'],
                      ['Deep learning', 1, 1, 0, '0 / 1'],
                    ].map(([s, w, r, y, c]) => (
                      <tr key={s}>
                        <td className="py-2 text-ink">{s}</td>
                        <td className="py-2 text-right">{w}</td>
                        <td className="py-2 text-right">{r}</td>
                        <td className="py-2 text-right">{y}</td>
                        <td className="py-2 text-right">{c}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 flex items-baseline justify-between border-t border-cloud pt-4 text-sm">
                <span className="text-graphite">17 / 20 × 100</span>
                <span className="font-display text-[28px] font-medium leading-none text-ink">85%</span>
              </p>
            </div>
          </div>
        </section>

        {/* Is / is not */}
        <section className="px-4 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 md:grid-cols-2">
            <div>
              <h2 className="text-[17px] font-medium text-ink">What you get</h2>
              <ul className="mt-5 divide-y divide-cloud border-y border-cloud">
                {IS.map((t) => (
                  <li key={t} className="flex gap-3 py-4 text-sm text-graphite">
                    <Check className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden /> {t}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-[17px] font-medium text-ink">What NoCapSkills is not</h2>
              <ul className="mt-5 divide-y divide-cloud border-y border-cloud">
                {IS_NOT.map((t) => (
                  <li key={t} className="flex gap-3 py-4 text-sm text-graphite">
                    <Minus className="mt-0.5 size-4 shrink-0 text-fog" aria-hidden /> {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-16 px-4 pb-24 sm:px-8 sm:pb-32">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-[1fr_2fr]">
            <SectionHeading eyebrow="FAQ" title="Questions, answered plainly." />
            <div className="divide-y divide-cloud border-y border-cloud">
              {FAQ.map(([q, a]) => (
                <details key={q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-medium text-ink [&::-webkit-details-marker]:hidden">
                    {q}
                    <Plus className="size-4 shrink-0 text-pewter transition-transform group-open:rotate-45" aria-hidden />
                  </summary>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-graphite">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-ink px-4 py-24 text-center sm:px-8 sm:py-28">
          <h2 className="mx-auto max-w-3xl text-balance font-display text-[28px] font-medium leading-tight text-white sm:text-[40px]">
            Start with your resume. Leave with a plan.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[17px] text-silver">Free for students. Takes under a minute to sign up.</p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex min-h-10 w-full items-center justify-center rounded bg-accent px-6 text-sm font-medium text-white transition-colors hover:bg-accent-hover sm:w-[220px]"
            >
              Create your account
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-10 w-full items-center justify-center rounded bg-white px-6 text-sm font-medium text-ink transition-colors hover:bg-cloud sm:w-[220px]"
            >
              Log in
            </Link>
          </div>
        </section>
      </main>

      <footer className="px-4 py-10 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-xs text-pewter sm:flex-row">
          <Logo />
          <p className="text-center">A minor project on AI-assisted skill-gap analysis and career guidance.</p>
          <div className="flex gap-4">
            <Link href="/login" className="transition-colors hover:text-ink">Log in</Link>
            <Link href="/register" className="transition-colors hover:text-ink">Create account</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
