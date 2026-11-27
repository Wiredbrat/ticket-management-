import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';

import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import EditTicketModal from '../../components/tickets/EditTicketModal';
import TicketDetailView from '../../components/tickets/TicketDetailView';
import { useAuthStore } from '../../store/authStore';
import { useTicketStore } from '../../store/ticketStore';
import { commentsService } from '../../services/commentsService';
import { activityService } from '../../services/activityService';
import { canModifyTicket } from '../../utils/permissions';
import { displayTicketId } from '../../utils/format';
import { getErrorMessage } from '../../utils/errors';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function UserTicketDetailsPage() {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  useDocumentTitle('Ticket Details');

  const user = useAuthStore((state) => state.user);
  const ticket = useTicketStore((state) => state.selectedTicket);
  const fetchTicket = useTicketStore((state) => state.fetchTicket);
  const updateTicket = useTicketStore((state) => state.updateTicket);
  const deleteTicket = useTicketStore((state) => state.deleteTicket);

  const [comments, setComments] = useState([]);
  const [activities, setActivities] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [activityLoading, setActivityLoading] = useState(true);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const loadTicket = useCallback(async () => {
    const result = await fetchTicket(ticketId, 'user');
    return result;
  }, [fetchTicket, ticketId]);

  const loadSupportingData = useCallback(async () => {
    setCommentsLoading(true);
    setActivityLoading(true);
    try {
      const [commentList, activityList] = await Promise.all([
        commentsService.list(ticketId),
        activityService.list(ticketId),
      ]);
      setComments(commentList);
      setActivities(activityList);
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

  const addComment = async (values) => {
    setCommentSubmitting(true);
    try {
      await commentsService.add(ticketId, values);
      toast.success('Comment posted');
      await Promise.all([
        loadSupportingData(),
        loadTicket().catch(() => null),
      ]);
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
      throw requestError;
    } finally {
      setCommentSubmitting(false);
    }
  };

  const saveTicket = async (values) => {
    setSaving(true);
    try {
      await updateTicket(ticketId, values);
      toast.success('Ticket updated');
      setEditing(false);
      await Promise.all([loadTicket(), loadSupportingData()]);
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
      throw requestError;
    } finally {
      setSaving(false);
    }
  };

  const removeTicket = async () => {
    setDeleting(true);
    try {
      await deleteTicket(ticketId);
      toast.success('Ticket deleted');
      navigate('/user/tickets', { replace: true });
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
    } finally {
      setDeleting(false);
    }
  };

  if (pageLoading) return <LoadingSkeleton variant="detail" />;

  if (error || !ticket) {
    return (
      <ErrorState
        title="Unable to open this ticket"
        message={getErrorMessage(error, 'The ticket may have been removed or you may not have access.')}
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
    <>
      <TicketDetailView
        ticket={ticket}
        comments={comments}
        activities={activities}
        currentUser={user}
        mode="user"
        onBack={() => navigate('/user/tickets')}
        onEdit={() => setEditing(true)}
        onDelete={() => setConfirmDelete(true)}
        canModify={canModifyTicket(ticket, user)}
        onAddComment={addComment}
        commentsLoading={commentsLoading}
        activityLoading={activityLoading}
        commentSubmitting={commentSubmitting}
      />

      <EditTicketModal
        open={editing}
        ticket={ticket}
        onClose={() => setEditing(false)}
        onSave={saveTicket}
        saving={saving}
      />

      <ConfirmationModal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={removeTicket}
        title="Delete this ticket?"
        description={`“${ticket.title}” and all comments will be permanently removed.`}
        details={`Ticket ID: ${displayTicketId(ticket)}`}
        confirmLabel="Delete ticket"
        variant="danger"
        loading={deleting}
      />
    </>
  );
}
