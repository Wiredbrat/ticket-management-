import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import EmptyState from '../common/EmptyState';
import { PRIORITY_COLORS } from '../../constants/charts';
import { PRIORITIES, PRIORITY_LABELS } from '../../constants/tickets';
import { useThemeStore } from '../../store/themeStore';

export default function PriorityChart({ byPriority = {} }) {
  const theme = useThemeStore((state) => state.theme);
  const isDark = theme === 'dark';
  const data = PRIORITIES.map((priority) => ({
    name: PRIORITY_LABELS[priority],
    value: Number(byPriority[priority]) || 0,
    color: PRIORITY_COLORS[priority],
  }));

  if (!data.some((item) => item.value > 0)) {
    return <EmptyState title="No tickets yet" description="Priority distribution appears here." compact />;
  }

  const axisColor = isDark ? '#64748b' : '#94a3b8';
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
          <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 11 }} tickLine={false} axisLine={false} />
          <YAxis
            allowDecimals={false}
            tick={{ fill: axisColor, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(148,163,184,0.12)' }}
            formatter={(value) => [`${value} tickets`, '']}
          />
          <Bar dataKey="value" name="Tickets" radius={[6, 6, 0, 0]} maxBarSize={44}>
            {data.map((item) => (
              <Cell key={item.name} fill={item.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
