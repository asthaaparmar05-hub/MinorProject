'use client';

import { useEffect, useState } from 'react';
import { ConfirmChips, RoleRanking, RoadmapSteps } from '@/components/landing/FeatureCards';

const SLIDES = [
  { title: 'Every role, ranked with reasons', text: 'Ten technology and data roles, scored with one documented formula.', Visual: RoleRanking },
  { title: 'You confirm every skill', text: 'Detected skills only count after you check them and set your level.', Visual: ConfirmChips },
  { title: 'A roadmap in the right order', text: 'Highest-impact gaps first, with prerequisites scheduled before them.', Visual: RoadmapSteps },
];
const INTERVAL_MS = 6000;

/** Right-hand panel on the auth pages: a slow carousel of product fragments, with dot controls. */
export default function AuthShowcase() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), INTERVAL_MS);
    return () => clearInterval(id);
  }, [paused]);

  const { title, text, Visual } = SLIDES[index];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="What NoCapSkills does"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="flex h-full flex-col justify-between rounded-card bg-ink p-10 text-white xl:p-14"
    >
      <p className="text-sm text-silver">Identify the gap. Prioritise the gap. Build the skill.</p>

      <div key={index} className="mx-auto w-full max-w-md animate-[fade_0.33s_ease-out]" aria-live="polite">
        <div className="rounded-card bg-white/[0.04] p-6 ring-1 ring-inset ring-white/10">
          <Visual />
        </div>
      </div>

      <div>
        <h2 className="font-display text-[28px] font-medium leading-tight">{title}</h2>
        <p className="mt-2 max-w-md text-[15px] text-silver">{text}</p>
        <div className="mt-8 flex gap-2" role="tablist" aria-label="Choose slide">
          {SLIDES.map((s, i) => (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={s.title}
              onClick={() => setIndex(i)}
              className={`h-1 rounded-full transition-all ${i === index ? 'w-8 bg-white' : 'w-4 bg-white/30 hover:bg-white/60'}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
