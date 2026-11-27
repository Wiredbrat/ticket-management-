import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import EmptyState from '../common/EmptyState';
import { STATUS_COLORS } from '../../constants/charts';
import { STATUSES, STATUS_LABELS } from '../../constants/tickets';

export default function StatusChart({ byStatus = {} }) {
  const data = STATUSES.map((status) => ({
    name: STATUS_LABELS[status],
    value: Number(byStatus[status]) || 0,
    color: STATUS_COLORS[status],
  }));
  const total = data.reduce((sum, item) => sum + item.value, 0);

  if (!total) {
    return <EmptyState title="No tickets yet" description="Status distribution appears here." compact />;
  }

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={58}
            outerRadius={88}
            paddingAngle={2}
            stroke="none"
          >
            {data.map((item) => (
              <Cell key={item.name} fill={item.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => [`${value} tickets`, '']} />
          <text
            x="50%"
            y="47%"
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-slate-900 text-xl font-semibold dark:fill-white"
          >
            {total}
          </text>
          <text
            x="50%"
            y="58%"
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-slate-400 text-[10px] uppercase tracking-wide"
          >
            Total
          </text>
        </PieChart>
      </ResponsiveContainer>
      <div className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1.5">
        {data.map((item) => (
          <span key={item.name} className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="h-2 w-2 rounded-full" style={{ background: item.color }} />
            {item.name} <span className="font-medium text-slate-700 dark:text-slate-200">{item.value}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
