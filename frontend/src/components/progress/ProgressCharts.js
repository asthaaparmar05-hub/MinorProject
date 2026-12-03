'use client';

import { Cell, Line, LineChart, CartesianGrid, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts';
import { formatDate } from '@/lib/format';

export function TaskStatusChart({ tasks }) {
  const data = [
    { name: 'Completed', value: tasks.completed, color: '#10b981' },
    { name: 'In progress', value: tasks.inProgress, color: '#6366f1' },
    { name: 'Not started', value: tasks.notStarted, color: '#cbd5e1' },
  ].filter((d) => d.value > 0);
  return (
    <div className="h-56" role="img" aria-label={`Tasks: ${tasks.completed} completed, ${tasks.inProgress} in progress, ${tasks.notStarted} not started`}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </Pie>
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function FitTrendChart({ points }) {
  const data = points.map((p, i) => ({ label: `#${i + 1} ${formatDate(p.createdAt)}`, fit: p.fitScore }));
  return (
    <div className="h-56" role="img" aria-label="Line chart of role fit across your analyses">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
          <CartesianGrid stroke="#e2e8f0" />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
          <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11, fill: '#64748b' }} />
          <Tooltip formatter={(v) => [`${v}%`, 'Role fit']} />
          <Line type="monotone" dataKey="fit" stroke="#4f46e5" strokeWidth={2} dot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
