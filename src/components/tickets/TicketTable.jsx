import { Eye, Pencil, Trash2 } from 'lucide-react';

import DataTable from '../common/DataTable';
import Avatar from '../common/Avatar';
import { PriorityBadge, StatusBadge } from '../common/Badge';
import { formatDate, displayTicketId } from '../../utils/format';
import { getEntityId } from '../../utils/normalizers';

const actionButton =
  'inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200';

export default function TicketTable({
  tickets = [],
  loading = false,
  variant = 'user',
  onView,
  onEdit,
  onDelete,
  canModify = false,
  emptyTitle = 'No tickets found',
  emptyDescription = 'Try adjusting your filters, or create a new ticket.',
  emptyAction,
}) {
  const columns = [
    {
      key: 'id',
      header: 'Ticket ID',
      render: (ticket) => (
        <span className="font-mono text-xs font-medium text-brand-600 dark:text-brand-400">
          {displayTicketId(ticket)}
        </span>
      ),
    },
    {
      key: 'title',
      header: 'Title',
      cellClassName: 'max-w-md',
      render: (ticket) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-slate-900 dark:text-white">{ticket.title}</p>
          <p className="mt-0.5 truncate text-xs text-slate-400 dark:text-slate-500">
            {ticket.category}
          </p>
        </div>
      ),
    },
  ];

  if (variant !== 'user' && variant !== 'recent-user') {
    columns.push({
      key: 'createdBy',
      header: 'Submitted By',
      render: (ticket) => (
        <div className="flex items-center gap-2">
          <Avatar user={ticket.createdBy} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-slate-800 dark:text-slate-100">
              {ticket.createdBy?.name || 'Unknown'}
            </p>
            <p className="truncate text-[11px] text-slate-400">{ticket.createdBy?.email}</p>
          </div>
        </div>
      ),
    });
  } else {
    columns.push({
      key: 'category',
      header: 'Category',
      render: (ticket) => <span className="text-xs">{ticket.category}</span>,
    });
  }

  if (variant !== 'recent-user' && variant !== 'recent-admin') {
    columns.push(
      {
        key: 'priority',
        header: 'Priority',
        render: (ticket) => <PriorityBadge priority={ticket.priority} />,
      },
      {
        key: 'status',
        header: 'Status',
        render: (ticket) => <StatusBadge status={ticket.status} />,
      },
    );
  }

  if (variant === 'admin') {
    columns.push({
      key: 'assignedTo',
      header: 'Assigned To',
      render: (ticket) =>
        ticket.assignedTo ? (
          <div className="flex items-center gap-2">
            <Avatar user={ticket.assignedTo} size="sm" />
            <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-200">
              {ticket.assignedTo.name}
            </span>
          </div>
        ) : (
          <span className="text-xs text-slate-400">Unassigned</span>
        ),
    });
  }

  columns.push({
    key: 'createdAt',
    header: 'Created',
    render: (ticket) => (
      <span className="whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
        {formatDate(ticket.createdAt)}
      </span>
    ),
  });

  if (!variant.startsWith('recent')) {
    columns.push({
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (ticket) => (
        <div
          className="flex justify-end gap-0.5"
          onClick={(event) => event.stopPropagation()}
        >
          {onView && (
            <button
              type="button"
              onClick={() => onView(ticket)}
              aria-label={`View ticket ${displayTicketId(ticket)}`}
              title="View details"
              className={actionButton}
            >
              <Eye className="h-4 w-4" />
            </button>
          )}
          {canModify && onEdit && getEntityId(ticket.createdBy) && (
            <button
              type="button"
              onClick={() => onEdit(ticket)}
              aria-label={`Edit ticket ${displayTicketId(ticket)}`}
              title="Edit ticket"
              className={actionButton}
            >
              <Pencil className="h-4 w-4" />
            </button>
          )}
          {canModify && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(ticket)}
              aria-label={`Delete ticket ${displayTicketId(ticket)}`}
              title="Delete ticket"
              className={`${actionButton} hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      ),
    });
  }

  return (
    <DataTable
      columns={columns}
      data={tickets}
      loading={loading}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      emptyAction={emptyAction}
      onRowClick={onView ? onView : undefined}
    />
  );
}
