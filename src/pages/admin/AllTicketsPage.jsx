import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import PageHeader from '../../components/common/PageHeader';
import { Card } from '../../components/common/Card';
import ErrorState from '../../components/common/ErrorState';
import Pagination from '../../components/common/Pagination';
import TicketFilters from '../../components/tickets/TicketFilters';
import TicketTable from '../../components/tickets/TicketTable';
import TicketCard from '../../components/tickets/TicketCard';
import { useTicketStore } from '../../store/ticketStore';
import { getErrorMessage } from '../../utils/errors';
import useDebounce from '../../hooks/useDebounce';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function AllTicketsPage() {
  useDocumentTitle('All Tickets');
  const navigate = useNavigate();

  const tickets = useTicketStore((state) => state.tickets);
  const pagination = useTicketStore((state) => state.pagination);
  const filters = useTicketStore((state) => state.filters);
  const loading = useTicketStore((state) => state.loading);
  const error = useTicketStore((state) => state.error);
  const setFilters = useTicketStore((state) => state.setFilters);
  const fetchTickets = useTicketStore((state) => state.fetchTickets);

  const debouncedSearch = useDebounce(filters.search, 350);
  const [failed, setFailed] = useState(false);

  const load = useCallback(
    () =>
      fetchTickets(
        {
          ...filters,
          search: debouncedSearch,
        },
        'admin',
      ),
    [
      fetchTickets,
      filters.status,
      filters.priority,
      filters.category,
      filters.dateFrom,
      filters.dateTo,
      filters.sortBy,
      filters.sortOrder,
      filters.page,
      filters.limit,
      debouncedSearch,
    ],
  );

  useEffect(() => {
    setFailed(false);
    load().catch(() => setFailed(true));
  }, [load]);

  const viewTicket = (ticket) => navigate(`/admin/tickets/${ticket.id}`);

  return (
    <div className="space-y-5">
      <PageHeader
        title="All Tickets"
        description="Review, filter and manage every support request in the system."
      />

      <Card className="p-4">
        <TicketFilters
          filters={filters}
          onChange={setFilters}
          showCategory
          showDate
          resultCount={pagination.total}
        />
      </Card>

      {(error || failed) && !loading && (
        <Card>
          <ErrorState
            title="Could not load tickets"
            message={getErrorMessage(error)}
            onRetry={() => {
              setFailed(false);
              load().catch(() => setFailed(true));
            }}
          />
        </Card>
      )}

      <Card>
        <div className="hidden lg:block">
          <TicketTable
            tickets={tickets}
            loading={loading}
            variant="admin"
            onView={viewTicket}
            canModify={false}
            emptyTitle={pagination.total ? 'No tickets on this page' : 'No tickets found'}
            emptyDescription="Try adjusting your filters."
          />
        </div>

        <div className="space-y-3 p-3 lg:hidden">
          {loading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((index) => (
                <div key={index} className="h-40 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              ))}
            </div>
          ) : tickets.length ? (
            tickets.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} variant="admin" onView={viewTicket} />
            ))
          ) : (
            <ErrorState title="No tickets found" message="Try adjusting your filters." />
          )}
        </div>

        {!loading && (
          <Pagination pagination={pagination} onPageChange={(page) => setFilters({ page })} />
        )}
      </Card>

    </div>
  );
}
