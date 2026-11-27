import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import ErrorState from '../../components/common/ErrorState';
import Pagination from '../../components/common/Pagination';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import TicketFilters from '../../components/tickets/TicketFilters';
import TicketTable from '../../components/tickets/TicketTable';
import TicketCard from '../../components/tickets/TicketCard';
import EditTicketModal from '../../components/tickets/EditTicketModal';
import { useTicketStore } from '../../store/ticketStore';
import { useAuthStore } from '../../store/authStore';
import { canModifyTicket } from '../../utils/permissions';
import { displayTicketId } from '../../utils/format';
import { getErrorMessage } from '../../utils/errors';
import useDebounce from '../../hooks/useDebounce';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function MyTicketsPage() {
  useDocumentTitle('My Tickets');
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);
  const tickets = useTicketStore((state) => state.tickets);
  const pagination = useTicketStore((state) => state.pagination);
  const filters = useTicketStore((state) => state.filters);
  const loading = useTicketStore((state) => state.loading);
  const error = useTicketStore((state) => state.error);
  const setFilters = useTicketStore((state) => state.setFilters);
  const fetchTickets = useTicketStore((state) => state.fetchTickets);
  const updateTicket = useTicketStore((state) => state.updateTicket);
  const deleteTicket = useTicketStore((state) => state.deleteTicket);

  const debouncedSearch = useDebounce(filters.search, 350);
  const [ticketToEdit, setTicketToEdit] = useState(null);
  const [ticketToDelete, setTicketToDelete] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(
    () =>
      fetchTickets(
        {
          ...filters,
          search: debouncedSearch,
        },
        'user',
      ),
    [
      fetchTickets,
      filters.status,
      filters.priority,
      filters.category,
      filters.sortBy,
      filters.sortOrder,
      filters.page,
      filters.limit,
      debouncedSearch,
    ],
  );

  useEffect(() => {
    load().catch(() => {
      // The store exposes the error and the UI renders a retry state.
    });
  }, [load]);

  const handleSave = async (values) => {
    if (!ticketToEdit) return;
    setSaving(true);
    try {
      await updateTicket(ticketToEdit.id, values);
      toast.success('Ticket updated successfully');
      setTicketToEdit(null);
      await load();
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
      throw requestError;
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!ticketToDelete) return;
    setDeleting(true);
    try {
      await deleteTicket(ticketToDelete.id);
      toast.success(`Ticket ${displayTicketId(ticketToDelete)} deleted`);
      setTicketToDelete(null);
      await load();
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
    } finally {
      setDeleting(false);
    }
  };

  const viewTicket = (ticket) => navigate(`/user/tickets/${ticket.id}`);

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Tickets"
        description="Search, filter and manage every ticket you have submitted."
        actions={
          <Link to="/user/tickets/create">
            <Button icon={PlusCircle}>Create ticket</Button>
          </Link>
        }
      />

      <Card className="p-4">
        <TicketFilters filters={filters} onChange={setFilters} resultCount={pagination.total} />
      </Card>

      {error && !loading && (
        <Card>
          <ErrorState
            title="Could not load your tickets"
            message={getErrorMessage(error)}
            onRetry={() => load().catch(() => {})}
          />
        </Card>
      )}

      <Card>
        <div className="hidden lg:block">
          <TicketTable
            tickets={tickets}
            loading={loading}
            variant="user"
            onView={viewTicket}
            onEdit={setTicketToEdit}
            onDelete={setTicketToDelete}
            canModify
            emptyTitle={pagination.total ? 'No tickets on this page' : 'No tickets found'}
            emptyDescription="Try changing your filters or create a new ticket."
            emptyAction={
              !pagination.total ? (
                <Link to="/user/tickets/create">
                  <Button size="sm" icon={PlusCircle}>
                    Create ticket
                  </Button>
                </Link>
              ) : null
            }
          />
        </div>

        <div className="space-y-3 p-3 lg:hidden">
          {loading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((index) => (
                <div key={index} className="h-36 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              ))}
            </div>
          ) : tickets.length ? (
            tickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                onView={viewTicket}
                onEdit={setTicketToEdit}
                onDelete={setTicketToDelete}
                canModify={canModifyTicket(ticket, user)}
              />
            ))
          ) : (
            <ErrorState
              title="No tickets found"
              message="Try adjusting your filters or create a new ticket."
            />
          )}
        </div>

        {!loading && (
          <Pagination
            pagination={pagination}
            onPageChange={(page) => setFilters({ page })}
          />
        )}
      </Card>

      <EditTicketModal
        open={Boolean(ticketToEdit)}
        ticket={ticketToEdit}
        onClose={() => setTicketToEdit(null)}
        onSave={handleSave}
        saving={saving}
      />

      <ConfirmationModal
        open={Boolean(ticketToDelete)}
        onClose={() => setTicketToDelete(null)}
        onConfirm={handleDelete}
        title="Delete this ticket?"
        description={`“${ticketToDelete?.title || ''}” and all of its comments will be permanently removed. This cannot be undone.`}
        details={ticketToDelete ? `Ticket ID: ${displayTicketId(ticketToDelete)}` : null}
        confirmLabel="Delete ticket"
        variant="danger"
        loading={deleting}
      />
    </div>
  );
}
