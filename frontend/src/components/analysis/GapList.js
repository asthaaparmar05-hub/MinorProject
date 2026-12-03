import { Badge } from '@/components/common/ui';
import { CURRENT_STATE, IMPORTANCE, PRIORITY, STATUS, levelLabel } from '@/lib/format';

const SECTIONS = [
  { key: 'HIGH', title: 'High-priority gaps', hint: 'Gap of 2 or more levels' },
  { key: 'IMPROVE', title: 'Improvement needed', hint: 'Gap of 1 level' },
  { key: 'MET', title: 'Requirements met', hint: 'No gap' },
];

function GapRow({ g }) {
  return (
    <li className="py-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-medium text-slate-900">
            {g.skillName}
            {g.groupLabel && <span className="ml-2 text-xs font-normal text-slate-500">{g.groupLabel}</span>}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            You: <strong className="text-slate-700">{levelLabel(g.currentLevel)}</strong> ({CURRENT_STATE[g.currentState]}). Needed:{' '}
            <strong className="text-slate-700">{levelLabel(g.requiredLevel)}</strong>
            {g.gap > 0 && <>. Gap: <strong className="text-slate-700">{g.gap}</strong></>}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge tone={IMPORTANCE[g.importance].tone}>{IMPORTANCE[g.importance].label}</Badge>
          <Badge tone={STATUS[g.status].tone}>{STATUS[g.status].label}</Badge>
        </div>
      </div>
      <p className="mt-1.5 text-sm text-slate-600">{g.explanation}</p>
    </li>
  );
}

export default function GapList({ gaps }) {
  return (
    <div className="space-y-6">
      {SECTIONS.map(({ key, title, hint }) => {
        const items = gaps.filter((g) => g.priority === key);
        if (!items.length) return null;
        return (
          <section key={key}>
            <div className="mb-1 flex items-center gap-2">
              <Badge tone={PRIORITY[key].tone}>{items.length}</Badge>
              <h3 className="font-semibold text-slate-900">{title}</h3>
              <span className="text-xs text-slate-500">{hint}</span>
            </div>
            <ul className="divide-y divide-slate-100">
              {items.map((g) => (
                <GapRow key={g.skillId} g={g} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
