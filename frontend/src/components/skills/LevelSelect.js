'use client';

import { LEVELS } from '@/lib/format';
import { inputBase } from '@/components/common/ui';

/** Proficiency picker. `value` may be null (not chosen yet). */
export default function LevelSelect({ value, onChange, id, label = 'Proficiency', allowEmpty = false, disabled = false }) {
  return (
    <select
      id={id}
      aria-label={label}
      className={`${inputBase} w-auto py-1.5`}
      value={value ?? ''}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
    >
      {allowEmpty && (
        <option value="" disabled>
          Choose level...
        </option>
      )}
      {LEVELS.map((l) => (
        <option key={l.value} value={l.value}>
          {l.label}
        </option>
      ))}
    </select>
  );
}
