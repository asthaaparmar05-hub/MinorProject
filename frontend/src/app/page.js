import Link from 'next/link';
import {
  FileText, Sparkles, Layers, Database, Target, Briefcase, Map, ChartLine, ArrowRight, CircleCheck, Ban,
} from 'lucide-react';

const STEPS = [
  { icon: FileText, title: 'Profile and resume', text: 'Add your academic details, interests and preferred roles, and upload a PDF resume.' },
  { icon: Sparkles, title: 'Skill extraction', text: 'Technical and soft skills are detected from your resume, with the exact text as evidence.' },
  { icon: Layers, title: 'Skill normalisation', text: 'Variants like JS, Java Script and ReactJS are mapped to one standard skill.' },
  { icon: Database, title: 'Role requirements', text: 'A curated database of technology and data roles, with each skill weighted by importance.' },
  { icon: Target, title: 'Skill-gap analysis', text: 'Your confirmed levels are compared with each requirement: met, needs improvement, or missing.' },
  { icon: Briefcase, title: 'Explainable role matching', text: 'Roles are ranked by a documented fit score, and every score comes with reasons.' },
  { icon: Map, title: 'Learning roadmap', text: 'Gaps become ordered learning tasks, highest impact first, with curated resources.' },
  { icon: ChartLine, title: 'Projects and progress', text: 'Practical projects for your gaps, plus progress tracking across analyses.' },
];

const IS = [
  'A clear picture of which skills you have, which are missing, and what to learn first',
  'Transparent scores you can check by hand',
  'You stay in control: detected skills only count after you confirm them',
];
const IS_NOT = [
  'A prediction of your future career or salary',
  'A recruitment or candidate-selection system',
  'A replacement for a career counsellor or mentor',
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg bg-indigo-600 text-sm font-black text-white">N</span>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            NoCap<span className="text-indigo-600">Skills</span>
          </span>
        </Link>
        <nav className="flex items-center gap-2">
          <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
            Log in
          </Link>
          <Link href="/register" className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500">
            Get started
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-10 text-center sm:px-6 sm:pt-16">
          <p className="mx-auto inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
            Identify the gap. Prioritise the gap. Build the skill.
          </p>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Know exactly which skills to build next, and why.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
            NoCapSkills compares your skills with the requirements of technology and data career roles, explains every
            match and gap, and turns your priority gaps into a learning roadmap with practical projects.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/register" className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white shadow-sm hover:bg-indigo-500">
              Create your free account <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link href="/login" className="rounded-lg px-5 py-3 font-semibold text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50">
              I already have an account
            </Link>
          </div>
        </section>

        <section className="bg-slate-50 py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-center text-2xl font-bold text-slate-900">How it works</h2>
            <p className="mx-auto mt-2 max-w-2xl text-center text-slate-600">
              One connected workflow, from your resume to a plan you can act on.
            </p>
            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map(({ icon: Icon, title, text }, i) => (
                <li key={title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-lg bg-indigo-50 text-indigo-600">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="text-xs font-semibold text-slate-400">STEP {i + 1}</span>
                  </div>
                  <h3 className="mt-3 font-semibold text-slate-900">{title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-6 px-4 py-16 sm:px-6 md:grid-cols-2">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-6">
            <h2 className="text-lg font-bold text-slate-900">What you get</h2>
            <ul className="mt-4 space-y-3">
              {IS.map((t) => (
                <li key={t} className="flex gap-2 text-sm text-slate-700">
                  <CircleCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-lg font-bold text-slate-900">What NoCapSkills is not</h2>
            <ul className="mt-4 space-y-3">
              {IS_NOT.map((t) => (
                <li key={t} className="flex gap-2 text-sm text-slate-700">
                  <Ban className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden /> {t}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        NoCapSkills: a minor project on AI-assisted skill-gap analysis and career guidance.
      </footer>
    </div>
  );
}
