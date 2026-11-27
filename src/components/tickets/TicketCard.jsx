import { Eye, Pencil, Trash2 } from 'lucide-react';

import { PriorityBadge, StatusBadge } from '../common/Badge';
import { formatDate, displayTicketId, truncate } from '../../utils/format';
import { getEntityId } from '../../utils/normalizers';
import { Card } from '../common/Card';

export default function TicketCard({ ticket, variant = 'user', onView, onEdit, onDelete, canModify }) {
  return (
    <Card className="p-4 lg:hidden">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-medium text-brand-600 dark:text-brand-400">
            {displayTicketId(ticket)}
          </p>
          <button
            type="button"
            onClick={() => onView?.(ticket)}
            className="mt-1 text-left text-sm font-semibold leading-snug text-slate-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400"
          >
            {ticket.title}
          </button>
        </div>
        <StatusBadge status={ticket.status} />
      </div>

      <p className="mt-2 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
        {truncate(ticket.description, 140)}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <PriorityBadge priority={ticket.priority} />
        <span className="text-xs text-slate-500 dark:text-slate-400">{ticket.category}</span>
        <span className="text-xs text-slate-400">·</span>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {formatDate(ticket.createdAt)}
        </span>
      </div>

      {variant === 'admin' && (
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Submitted by <span className="font-medium">{ticket.createdBy?.name || 'Unknown'}</span>
          {' · '}
          Assigned to <span className="font-medium">{ticket.assignedTo?.name || 'Unassigned'}</span>
        </p>
      )}

      <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
        <button
          type="button"
          onClick={() => onView?.(ticket)}
          className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md bg-slate-100 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <Eye className="h-3.5 w-3.5" /> View
        </button>
        {canModify && onEdit && getEntityId(ticket.createdBy) && (
          <button
            type="button"
            onClick={() => onEdit(ticket)}
            aria-label="Edit ticket"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}
        {canModify && onDelete && (
          <button
            type="button"
            onClick={() => onDelete(ticket)}
            aria-label="Delete ticket"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </Card>
  );
}
