import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';

import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';
import TicketDetailView from '../../components/tickets/TicketDetailView';
import { useAuthStore } from '../../store/authStore';
import { useTicketStore } from '../../store/ticketStore';
import { commentsService } from '../../services/commentsService';
import { activityService } from '../../services/activityService';
import { adminService } from '../../services/adminService';
import { getEntityId } from '../../utils/normalizers';
import { getErrorMessage } from '../../utils/errors';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function AdminTicketDetailsPage() {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  useDocumentTitle('Ticket Details');

  const currentUser = useAuthStore((state) => state.user);
  const ticket = useTicketStore((state) => state.selectedTicket);
  const fetchTicket = useTicketStore((state) => state.fetchTicket);

  const [comments, setComments] = useState([]);
  const [activities, setActivities] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [activityLoading, setActivityLoading] = useState(true);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);

  const loadTicket = useCallback(
    () => fetchTicket(ticketId, 'admin'),
    [fetchTicket, ticketId],
  );

  const loadSupportingData = useCallback(async () => {
    setCommentsLoading(true);
    setActivityLoading(true);
    try {
      const [commentList, activityList, adminList] = await Promise.all([
        commentsService.list(ticketId),
        activityService.list(ticketId),
        adminService.getAdmins().catch(() => []),
      ]);
      setComments(commentList);
      setActivities(activityList);
      setAdmins(adminList);
    } finally {
      setCommentsLoading(false);
      setActivityLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    let active = true;
    setPageLoading(true);
    setError(null);

    Promise.all([loadTicket(), loadSupportingData()])
      .catch((requestError) => {
        if (active) setError(requestError);
      })
      .finally(() => {
        if (active) setPageLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadTicket, loadSupportingData]);

  // Prefer the real admin-list endpoint. Older/mock backends fall back to
  // administrators visible in the ticket, conversation and activity feed.
  const assigneeOptions = useMemo(() => {
    const candidates = admins.length
      ? admins
      : [
          currentUser,
          ticket?.assignedTo,
          ...comments.map((comment) => comment.author),
          ...activities.map((activity) => activity.actor),
        ];

    const seen = new Set();
    return candidates.filter((user) => {
      const id = getEntityId(user);
      const isAdmin = String(user?.role || '').toUpperCase() === 'ADMIN';
      if (!id || !isAdmin || seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }, [admins, currentUser, ticket, comments, activities]);

  const reload = async () => {
    await Promise.all([loadTicket(), loadSupportingData()]);
  };

  const performUpdate = async (action, successMessage) => {
    setUpdating(true);
    try {
      await action();
      toast.success(successMessage);
      await reload();
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
      throw requestError;
    } finally {
      setUpdating(false);
    }
  };

  const updateStatus = (status) =>
    performUpdate(
      () => adminService.updateStatus(ticketId, status),
      `Status updated to ${status.replaceAll('_', ' ').toLowerCase()}`,
    );

  const updatePriority = (priority) =>
    performUpdate(
      () => adminService.updatePriority(ticketId, priority),
      `Priority updated to ${priority.toLowerCase()}`,
    );

  const assignTicket = (assigneeId) =>
    performUpdate(
      () => adminService.assign(ticketId, assigneeId === '__none__' ? null : assigneeId),
      assigneeId === '__none__' ? 'Ticket unassigned' : 'Ticket assigned successfully',
    );

  const addComment = async (values) => {
    setCommentSubmitting(true);
    try {
      await commentsService.add(ticketId, values);
      toast.success('Response posted');
      await reload();
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
      throw requestError;
    } finally {
      setCommentSubmitting(false);
    }
  };

  if (pageLoading) return <LoadingSkeleton variant="detail" />;

  if (error || !ticket) {
    return (
      <ErrorState
        title="Unable to open this ticket"
        message={getErrorMessage(error, 'The ticket may have been removed or is unavailable.')}
        onRetry={() => {
          setError(null);
          setPageLoading(true);
          Promise.all([loadTicket(), loadSupportingData()])
            .catch(setError)
            .finally(() => setPageLoading(false));
        }}
      />
    );
  }

  return (
    <TicketDetailView
      ticket={ticket}
      comments={comments}
      activities={activities}
      currentUser={currentUser}
      mode="admin"
      onBack={() => navigate('/admin/tickets')}
      onAddComment={addComment}
      commentsLoading={commentsLoading}
      activityLoading={activityLoading}
      commentSubmitting={commentSubmitting}
      assigneeOptions={assigneeOptions}
      onUpdateStatus={updateStatus}
      onUpdatePriority={updatePriority}
      onAssign={assignTicket}
      updating={updating}
    />
  );
}
