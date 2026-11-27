import { cn } from '../../utils/cn';
import { PRIORITY_LABELS, STATUS_LABELS } from '../../constants/tickets';

const statusStyles = {
  OPEN: 'bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-500/30',
  IN_PROGRESS:
    'bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-500/30',
  RESOLVED:
    'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
  CLOSED:
    'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-700/40 dark:text-slate-300 dark:ring-slate-600',
};

const statusDots = {
  OPEN: 'bg-blue-500',
  IN_PROGRESS: 'bg-indigo-500',
  RESOLVED: 'bg-emerald-500',
  CLOSED: 'bg-slate-400',
};

const priorityStyles = {
  LOW: 'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-700/40 dark:text-slate-300 dark:ring-slate-600',
  MEDIUM:
    'bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-500/30',
  HIGH: 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30',
  URGENT:
    'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/30',
};

const base =
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset';

export function StatusBadge({ status, className }) {
  const key = String(status || 'OPEN').toUpperCase().replace(/[\s-]+/g, '_');
  return (
    <span className={cn(base, statusStyles[key] || statusStyles.OPEN, className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', statusDots[key] || statusDots.OPEN)} />
      {STATUS_LABELS[key] || status || 'Open'}
    </span>
  );
}

export function PriorityBadge({ priority, className }) {
  const key = String(priority || 'MEDIUM').toUpperCase();
  return (
    <span className={cn(base, priorityStyles[key] || priorityStyles.MEDIUM, className)}>
      {PRIORITY_LABELS[key] || priority || 'Medium'}
    </span>
  );
}

export function RoleBadge({ role, className }) {
  const isAdmin = String(role || '').toUpperCase() === 'ADMIN';
  return (
    <span
      className={cn(
        base,
        isAdmin
          ? 'bg-brand-50 text-brand-700 ring-brand-200 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30'
          : 'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-700/40 dark:text-slate-300 dark:ring-slate-600',
        className,
      )}
    >
      {isAdmin ? 'Admin' : 'User'}
    </span>
  );
}
