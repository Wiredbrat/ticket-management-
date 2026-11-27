import { ArrowLeft, CalendarDays, Clock3, Pencil, Tag, Trash2, UserRound } from 'lucide-react';

import Avatar from '../common/Avatar';
import Button from '../common/Button';
import { Card, CardBody, CardHeader } from '../common/Card';
import { PriorityBadge, RoleBadge, StatusBadge } from '../common/Badge';
import CommentList from '../comments/CommentList';
import CommentForm from '../comments/CommentForm';
import ActivityTimeline from './ActivityTimeline';
import AdminTicketControls from './AdminTicketControls';
import { formatDate, formatDateTime, displayTicketId } from '../../utils/format';

function DetailRow({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3 py-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
          {label}
        </p>
        <div className="mt-0.5 text-sm text-slate-800 dark:text-slate-100">{children}</div>
      </div>
    </div>
  );
}

export default function TicketDetailView({
  ticket,
  comments = [],
  activities = [],
  currentUser,
  mode = 'user',
  onBack,
  onEdit,
  onDelete,
  canModify = false,
  onAddComment,
  commentsLoading = false,
  activityLoading = false,
  commentSubmitting = false,
  assigneeOptions = [],
  onUpdateStatus,
  onUpdatePriority,
  onAssign,
  updating = false,
}) {
  const isAdminMode = mode === 'admin';

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={onBack} className="-ml-3">
        Back to tickets
      </Button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-medium text-brand-600 dark:text-brand-400">
              {displayTicketId(ticket)}
            </span>
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
          <h1 className="mt-2 text-xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            {ticket.title}
          </h1>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Created {formatDateTime(ticket.createdAt)} · Last updated{' '}
            {formatDateTime(ticket.updatedAt)}
          </p>
        </div>

        {canModify && (
          <div className="flex shrink-0 gap-2">
            {onEdit && (
              <Button variant="secondary" size="sm" icon={Pencil} onClick={() => onEdit(ticket)}>
                Edit
              </Button>
            )}
            {onDelete && (
              <Button
                variant="secondary"
                size="sm"
                icon={Trash2}
                onClick={() => onDelete(ticket)}
                className="text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
              >
                Delete
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <CardHeader title="Description" />
            <CardBody>
              <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700 dark:text-slate-300">
                {ticket.description}
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Conversation"
              description={`${comments.length} ${comments.length === 1 ? 'comment' : 'comments'}`}
            />
            <CardBody className="space-y-6">
              <CommentList comments={comments} loading={commentsLoading} />
              {onAddComment && (
                <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
                  <CommentForm
                    user={currentUser}
                    onSubmit={onAddComment}
                    submitting={commentSubmitting}
                  />
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader title="Ticket details" />
            <CardBody className="divide-y divide-slate-100 dark:divide-slate-800">
              <DetailRow icon={Tag} label="Category">
                {ticket.category}
              </DetailRow>
              <DetailRow icon={CalendarDays} label="Created">
                {formatDate(ticket.createdAt, { hour: 'numeric', minute: '2-digit' })}
              </DetailRow>
              <DetailRow icon={Clock3} label="Last updated">
                {formatDate(ticket.updatedAt, { hour: 'numeric', minute: '2-digit' })}
              </DetailRow>
              <DetailRow icon={UserRound} label="Submitted by">
                <div className="flex items-center gap-2">
                  <Avatar user={ticket.createdBy} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium">{ticket.createdBy?.name || 'Unknown'}</p>
                    <p className="truncate text-[11px] text-slate-400">{ticket.createdBy?.email}</p>
                  </div>
                  <RoleBadge role={ticket.createdBy?.role} />
                </div>
              </DetailRow>
              <DetailRow icon={UserRound} label="Assigned to">
                {ticket.assignedTo ? (
                  <div className="flex items-center gap-2">
                    <Avatar user={ticket.assignedTo} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium">{ticket.assignedTo.name}</p>
                      <p className="truncate text-[11px] text-slate-400">{ticket.assignedTo.email}</p>
                    </div>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400">Unassigned</span>
                )}
              </DetailRow>
              {ticket.resolvedAt && (
                <DetailRow icon={CalendarDays} label="Resolved">
                  {formatDate(ticket.resolvedAt, { hour: 'numeric', minute: '2-digit' })}
                </DetailRow>
              )}
            </CardBody>
          </Card>

          {isAdminMode && (
            <AdminTicketControls
              ticket={ticket}
              assigneeOptions={assigneeOptions}
              onUpdateStatus={onUpdateStatus}
              onUpdatePriority={onUpdatePriority}
              onAssign={onAssign}
              updating={updating}
            />
          )}

          <Card>
            <CardHeader title="Activity" description="Every change to this ticket, newest first." />
            <CardBody>
              <ActivityTimeline activities={activities} loading={activityLoading} />
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
