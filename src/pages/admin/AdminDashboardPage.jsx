import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Archive,
  ArrowRight,
  CircleDot,
  ClipboardList,
  Flame,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import { Card, CardBody, CardHeader } from '../../components/common/Card';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';
import TicketTable from '../../components/tickets/TicketTable';
import StatusChart from '../../components/dashboard/StatusChart';
import PriorityChart from '../../components/dashboard/PriorityChart';
import TrendChart from '../../components/dashboard/TrendChart';
import { dashboardService } from '../../services/dashboardService';
import { getErrorMessage } from '../../utils/errors';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function AdminDashboardPage() {
  useDocumentTitle('Dashboard');
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await dashboardService.getAdminDashboard());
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
        title="Admin dashboard"
        description="A live overview of all support activity across your workspace."
        actions={
          <Link to="/admin/tickets">
            <button className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800">
              View all tickets <ArrowRight className="h-4 w-4" />
            </button>
          </Link>
        }
      />

      {loading ? (
        <>
          <LoadingSkeleton variant="cards" rows={6} />
          <LoadingSkeleton />
        </>
      ) : error ? (
        <Card>
          <CardBody>
            <ErrorState
              title="Could not load the dashboard"
              message={getErrorMessage(error)}
              onRetry={load}
            />
          </CardBody>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label="Total Tickets" value={stats.total} icon={ClipboardList} accent="indigo" />
            <StatCard label="Open" value={stats.open} icon={CircleDot} accent="blue" />
            <StatCard label="In Progress" value={stats.inProgress} icon={Loader2} accent="amber" />
            <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle2} accent="emerald" />
            <StatCard label="Closed" value={stats.closed} icon={Archive} accent="slate" />
            <StatCard
              label="High / Urgent"
              value={stats.highPriority}
              icon={Flame}
              accent="rose"
              hint="Needs attention"
            />
          </div>

          <div className="grid gap-5 xl:grid-cols-3">
            <Card>
              <CardHeader title="Tickets by status" description="Current distribution" />
              <CardBody>
                <StatusChart byStatus={stats.byStatus} />
              </CardBody>
            </Card>
            <Card>
              <CardHeader title="Tickets by priority" description="Workload by urgency" />
              <CardBody>
                <PriorityChart byPriority={stats.byPriority} />
              </CardBody>
            </Card>
            <Card>
              <CardHeader title="Creation trends" description="Last 14 days" />
              <CardBody>
                <TrendChart trends={data?.trends} />
              </CardBody>
            </Card>
          </div>

          <Card>
            <CardHeader
              title="Recently submitted"
              description="The newest tickets across all users."
              action={
                <Link
                  to="/admin/tickets"
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            <div className="py-2">
              <TicketTable
                tickets={data?.recentTickets || []}
                variant="recent-admin"
                onView={(ticket) => navigate(`/admin/tickets/${ticket.id}`)}
                emptyTitle="No tickets yet"
                emptyDescription="New submissions will appear here."
              />
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
