import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Archive,
  ArrowRight,
  CircleDot,
  ClipboardList,
  Loader2,
  PlusCircle,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';

import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import StatCard from '../../components/common/StatCard';
import { Card, CardBody, CardHeader } from '../../components/common/Card';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';
import TicketTable from '../../components/tickets/TicketTable';
import { dashboardService } from '../../services/dashboardService';
import { getErrorMessage } from '../../utils/errors';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function UserDashboardPage() {
  useDocumentTitle('Dashboard');
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await dashboardService.getUserDashboard());
    } catch (requestError) {
      setError(requestError);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const stats = data?.stats || {};

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="A quick view of your support requests and where they stand."
        actions={
          <Link to="/user/tickets/create">
            <Button icon={PlusCircle}>Create ticket</Button>
          </Link>
        }
      />

      {loading ? (
        <LoadingSkeleton variant="cards" rows={5} />
      ) : error ? (
        <Card>
          <CardBody>
            <ErrorState
              title="Could not load your dashboard"
              message={getErrorMessage(error)}
              onRetry={load}
            />
          </CardBody>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard label="Total Tickets" value={stats.total} icon={ClipboardList} accent="indigo" />
            <StatCard label="Open" value={stats.open} icon={CircleDot} accent="blue" />
            <StatCard label="In Progress" value={stats.inProgress} icon={Loader2} accent="amber" />
            <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle2} accent="emerald" />
            <StatCard label="Closed" value={stats.closed} icon={Archive} accent="slate" />
          </div>

          <Card>
            <CardHeader
              title="Recent tickets"
              description="Your five most recently submitted requests."
              action={
                <Link
                  to="/user/tickets"
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            <div className="py-2">
              <TicketTable
                tickets={data?.recentTickets || []}
                variant="recent-user"
                loading={false}
                emptyTitle="No tickets yet"
                emptyDescription="Create your first support ticket to get started."
                emptyAction={
                  <Link to="/user/tickets/create">
                    <Button size="sm" icon={PlusCircle}>
                      Create ticket
                    </Button>
                  </Link>
                }
                onView={(ticket) => navigate(`/user/tickets/${ticket.id}`)}
              />
            </div>
          </Card>

          <div className="rounded-xl border border-brand-100 bg-brand-50/60 p-5 dark:border-brand-900/50 dark:bg-brand-950/20">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-brand-900 dark:text-brand-200">
                  Need help with something else?
                </p>
                <p className="mt-1 text-xs text-brand-700/80 dark:text-brand-300/80">
                  Add as much detail as possible so our team can help you faster.
                </p>
              </div>
              <Link to="/user/tickets/create">
                <Button size="sm" variant="secondary">
                  New ticket
                </Button>
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
