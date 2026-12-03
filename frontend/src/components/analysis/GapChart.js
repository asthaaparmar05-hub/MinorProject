'use client';

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { levelLabel } from '@/lib/format';

/** Current vs required level per requirement (0 None ... 3 Strong). */
export default function GapChart({ gaps }) {
  const data = gaps.map((g) => ({ name: g.skillName, Current: g.currentLevel, Required: g.requiredLevel }));
  const height = Math.max(220, data.length * 38 + 70);
  return (
    <div style={{ height }} role="img" aria-label="Bar chart comparing your current level with the required level for each skill">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, bottom: 8, left: 8 }} barGap={2}>
          <CartesianGrid horizontal={false} stroke="#e2e8f0" />
          <XAxis type="number" domain={[0, 3]} ticks={[0, 1, 2, 3]} tickFormatter={levelLabel} tick={{ fontSize: 12, fill: '#64748b' }} />
          <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 12, fill: '#334155' }} />
          <Tooltip formatter={(value, key) => [levelLabel(value), key]} cursor={{ fill: '#f1f5f9' }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="Required" fill="#cbd5e1" radius={[0, 4, 4, 0]} barSize={10} />
          <Bar dataKey="Current" fill="#4f46e5" radius={[0, 4, 4, 0]} barSize={10} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
