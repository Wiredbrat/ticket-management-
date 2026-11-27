import { MessageSquare } from 'lucide-react';

import Avatar from '../common/Avatar';
import { RoleBadge } from '../common/Badge';
import EmptyState from '../common/EmptyState';
import { formatRelativeTime } from '../../utils/format';

export default function CommentList({ comments = [], loading = false }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[0, 1].map((index) => (
          <div key={index} className="animate-pulse rounded-lg border border-slate-100 p-4 dark:border-slate-800">
            <div className="h-3 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-3 h-3 w-full rounded bg-slate-100 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    );
  }

  if (!comments.length) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No comments yet"
        description="Start the conversation with a comment below."
        compact
      />
    );
  }

  return (
    <ul className="space-y-4" aria-label="Ticket comments">
      {comments.map((comment) => (
        <li
          key={comment.id}
          className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-start gap-3">
            <Avatar user={comment.author} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-slate-900 dark:text-white">
                  {comment.author?.name || 'Unknown user'}
                </span>
                <RoleBadge role={comment.author?.role} />
                <span className="text-xs text-slate-400" title={comment.createdAt}>
                  {formatRelativeTime(comment.createdAt)}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {comment.message}
              </p>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
