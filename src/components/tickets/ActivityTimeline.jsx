import {
  CircleCheck,
  Clock3,
  MessageSquarePlus,
  Pencil,
  RefreshCcw,
  UserPlus,
} from 'lucide-react';

import EmptyState from '../common/EmptyState';
import { formatDateTime, formatRelativeTime } from '../../utils/format';
import { cn } from '../../utils/cn';

const typeConfig = {
  CREATED: { icon: CircleCheck, className: 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400' },
  UPDATED: { icon: Pencil, className: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' },
  STATUS_CHANGED: { icon: RefreshCcw, className: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400' },
  PRIORITY_CHANGED: { icon: Clock3, className: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400' },
  COMMENT_ADDED: { icon: MessageSquarePlus, className: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400' },
  RESOLVED: { icon: CircleCheck, className: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400' },
  ASSIGNED: { icon: UserPlus, className: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400' },
};

export default function ActivityTimeline({ activities = [], loading = false }) {
  if (loading) {
    return (
      <div className="space-y-4">
        {[0, 1, 2].map((index) => (
          <div key={index} className="flex animate-pulse gap-3">
            <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-800" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-3 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-2.5 w-1/3 rounded bg-slate-100 dark:bg-slate-800" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!activities.length) {
    return <EmptyState title="No activity recorded" description="Updates will appear here." compact />;
  }

  return (
    <ol className="relative space-y-5" aria-label="Ticket activity">
      {activities.map((activity, index) => {
        const config = typeConfig[activity.type] || typeConfig.UPDATED;
        const Icon = config.icon;
        const isLast = index === activities.length - 1;

        return (
          <li key={activity.id} className="relative flex gap-3">
            {!isLast && (
              <span className="absolute left-[15px] top-9 h-[calc(100%-8px)] w-px bg-slate-200 dark:bg-slate-800" />
            )}
            <span className={cn('relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full', config.className)}>
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                {activity.description}
              </p>
              <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                {activity.actor?.name || 'System'}
                {' · '}
                <span title={formatDateTime(activity.createdAt)}>
                  {formatRelativeTime(activity.createdAt)}
                </span>
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
