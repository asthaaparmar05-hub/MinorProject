'use client';

import { useMemo, useState } from 'react';
import { Check, X, Trash2, Search, Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { useApi } from '@/hooks/useApi';
import { LEVELS, categoryLabel, CATEGORY_LABELS } from '@/lib/format';
import LevelSelect from '@/components/skills/LevelSelect';
import { Alert, Badge, Button, Card, CardBody, CardTitle, EmptyState, ErrorState, LoadingBlock, PageHeader, inputClass } from '@/components/common/ui';

const norm = (s) => s.toLowerCase().replace(/[-_]/g, ' ').replace(/\s+/g, ' ').trim();

function PendingRow({ skill, onConfirm, onReject, busy }) {
  const [level, setLevel] = useState(null);
  return (
    <li className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="font-medium text-slate-900">
          {skill.name} <span className="text-xs font-normal text-slate-500">{categoryLabel(skill.category)}</span>
        </p>
        {skill.evidence && <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{skill.evidence}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Badge tone={skill.confidence >= 0.85 ? 'emerald' : 'amber'} title="Detection confidence">
          {Math.round((skill.confidence ?? 0) * 100)}%
        </Badge>
        <LevelSelect id={`lvl-${skill.skillId}`} label={`Your level in ${skill.name}`} value={level} onChange={setLevel} allowEmpty />
        <Button size="sm" disabled={level === null || busy} onClick={() => onConfirm(skill.skillId, level)} title="Confirm with this level">
          <Check className="size-4" aria-hidden /> Confirm
        </Button>
        <Button size="sm" variant="ghost" disabled={busy} onClick={() => onReject(skill.skillId)} title="This detection is wrong">
          <X className="size-4" aria-hidden /> Reject
        </Button>
      </div>
    </li>
  );
}

function AddSkill({ catalogue, owned, onAdd, busy }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [level, setLevel] = useState(1);

  const matches = useMemo(() => {
    const q = norm(query);
    if (!q) return [];
    return catalogue
      .filter((s) => !owned.has(s.id))
      .map((s) => {
        const names = [s.name, ...s.aliases].map(norm);
        const exact = names.includes(q);
        const starts = names.some((n) => n.startsWith(q));
        const contains = names.some((n) => n.includes(q));
        return { s, rank: exact ? 0 : starts ? 1 : contains ? 2 : 9 };
      })
      .filter((m) => m.rank < 9)
      .sort((a, b) => a.rank - b.rank || a.s.name.localeCompare(b.s.name))
      .slice(0, 8)
      .map((m) => m.s);
  }, [query, catalogue, owned]);

  return (
    <Card>
      <CardTitle description='Search by name or common alias. For example, "JS" finds JavaScript and "sklearn" finds scikit-learn.'>Add a skill manually</CardTitle>
      <CardBody className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-slate-400" aria-hidden />
          <input
            className={`${inputClass} pl-9`}
            placeholder="Search the skill catalogue..."
            aria-label="Search skills"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSelected(null); }}
          />
        </div>
        {query && !selected && (
          matches.length ? (
            <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
              {matches.map((s) => (
                <li key={s.id}>
                  <button type="button" className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-slate-50" onClick={() => setSelected(s)}>
                    <span>
                      <span className="font-medium text-slate-900">{s.name}</span>
                      {s.aliases.length > 0 && <span className="ml-2 text-xs text-slate-500">also: {s.aliases.slice(0, 3).join(', ')}</span>}
                    </span>
                    <span className="text-xs text-slate-500">{categoryLabel(s.category)}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">
              No catalogue skill matches &quot;{query}&quot;. The catalogue is curated, so unknown terms are not guessed.
            </p>
          )
        )}
        {selected && (
          <div className="flex flex-wrap items-center gap-3 rounded-lg bg-indigo-50 p-3">
            <span className="text-sm font-medium text-slate-900">{selected.name}</span>
            <LevelSelect id="add-level" label={`Your level in ${selected.name}`} value={level} onChange={setLevel} />
            <Button
              size="sm"
              loading={busy}
              onClick={async () => {
                const ok = await onAdd(selected.id, level);
                if (ok) { setQuery(''); setSelected(null); setLevel(1); }
              }}
            >
              <Plus className="size-4" aria-hidden /> Add skill
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSelected(null)}>Cancel</Button>
          </div>
        )}
      </CardBody>
    </Card>
  );
}

export default function SkillsPage() {
  const mine = useApi('/skills');
  const catalogue = useApi('/skills/catalogue');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  async function save(updates, successText) {
    setBusy(true);
    setMessage(null);
    try {
      const res = await api.put('/skills', { updates });
      mine.setData(res.data);
      if (successText) setMessage({ tone: 'success', text: successText });
      return true;
    } catch (err) {
      setMessage({ tone: 'error', text: err.message });
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function remove(skillId, name) {
    setBusy(true);
    setMessage(null);
    try {
      const res = await api.del(`/skills/${skillId}`);
      mine.setData(res.data);
      setMessage({ tone: 'success', text: `${name} removed from your profile.` });
    } catch (err) {
      setMessage({ tone: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  const error = mine.error || catalogue.error;
  if (error) return <ErrorState error={error} onRetry={() => { mine.reload(); catalogue.reload(); }} />;
  if (!mine.data || !catalogue.data) return <LoadingBlock label="Loading your skills..." />;

  const { confirmed, pending, rejected } = mine.data;
  const owned = new Set([...confirmed, ...pending].map((s) => s.skillId));
  const grouped = Object.keys(CATEGORY_LABELS)
    .map((cat) => ({ cat, items: confirmed.filter((s) => s.category === cat) }))
    .filter((g) => g.items.length);

  return (
    <>
      <PageHeader
        title="My Skills"
        description="Only confirmed skills count in an analysis. Set each level honestly. The levels you choose decide your gaps."
      />

      <Card className="mb-6">
        <CardBody className="grid gap-3 sm:grid-cols-4">
          {LEVELS.map((l) => (
            <div key={l.value} className="text-sm">
              <p className="font-semibold text-slate-900">{l.value}: {l.label}</p>
              <p className="text-xs text-slate-500">{l.hint}</p>
            </div>
          ))}
        </CardBody>
      </Card>

      {message && <Alert tone={message.tone} className="mb-4">{message.text}</Alert>}

      {pending.length > 0 && (
        <Card className="mb-6 border-amber-200">
          <CardTitle description="These were detected in your resume. Choose your real level and confirm, or reject anything that is wrong.">
            Review detected skills ({pending.length})
          </CardTitle>
          <CardBody>
            <ul className="divide-y divide-slate-100">
              {pending.map((s) => (
                <PendingRow
                  key={s.skillId}
                  skill={s}
                  busy={busy}
                  onConfirm={(skillId, level) => save([{ skillId, status: 'CONFIRMED', proficiency: level }], `${s.name} confirmed.`)}
                  onReject={(skillId) => save([{ skillId, status: 'REJECTED' }], `${s.name} rejected. It will not be suggested again.`)}
                />
              ))}
            </ul>
          </CardBody>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          {confirmed.length === 0 ? (
            <EmptyState title="No confirmed skills yet">
              Upload your resume on Resume Analysis and confirm the detected skills, or add skills manually.
            </EmptyState>
          ) : (
            <Card>
              <CardTitle description="Changing a level saves immediately.">Confirmed skills ({confirmed.length})</CardTitle>
              <CardBody className="space-y-5">
                {grouped.map(({ cat, items }) => (
                  <section key={cat}>
                    <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{categoryLabel(cat)}</h3>
                    <ul className="divide-y divide-slate-100">
                      {items.map((s) => (
                        <li key={s.skillId} className="flex items-center justify-between gap-3 py-2">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-900">{s.name}</span>
                            <Badge tone="slate">{s.origin === 'RESUME' ? 'from resume' : 'added by you'}</Badge>
                          </div>
                          <div className="flex items-center gap-1">
                            <LevelSelect
                              id={`c-${s.skillId}`}
                              label={`Your level in ${s.name}`}
                              value={s.proficiency}
                              disabled={busy}
                              onChange={(level) => save([{ skillId: s.skillId, status: 'CONFIRMED', proficiency: level }])}
                            />
                            <Button variant="ghost" size="sm" disabled={busy} onClick={() => remove(s.skillId, s.name)} aria-label={`Remove ${s.name}`}>
                              <Trash2 className="size-4" aria-hidden />
                            </Button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </CardBody>
            </Card>
          )}
        </div>

        <div className="space-y-6 lg:col-span-2">
          <AddSkill
            catalogue={catalogue.data.skills}
            owned={owned}
            busy={busy}
            onAdd={(skillId, level) => {
              const name = catalogue.data.skills.find((s) => s.id === skillId)?.name;
              return save([{ skillId, status: 'CONFIRMED', proficiency: level }], `${name} added.`);
            }}
          />
          {rejected.length > 0 && (
            <Card>
              <CardTitle description="Detections you said were wrong. Add one back if you change your mind.">Rejected detections</CardTitle>
              <CardBody>
                <ul className="flex flex-wrap gap-2">
                  {rejected.map((s) => (
                    <li key={s.skillId}>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => remove(s.skillId, s.name)}
                        className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600 hover:bg-slate-200"
                        title="Forget this rejection (it may be suggested again on your next upload)"
                      >
                        {s.name} x
                      </button>
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
