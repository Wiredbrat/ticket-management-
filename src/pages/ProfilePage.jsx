import { useState } from 'react';
import { RotateCcw, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

import Avatar from '../components/common/Avatar';
import Button from '../components/common/Button';
import { Card, CardBody, CardHeader } from '../components/common/Card';
import PageHeader from '../components/common/PageHeader';
import { RoleBadge } from '../components/common/Badge';
import ConfirmationModal from '../components/common/ConfirmationModal';
import { useAuthStore } from '../store/authStore';
import { isMockMode } from '../config';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { formatDate } from '../utils/format';

export default function ProfilePage() {
  useDocumentTitle('Profile');
  const user = useAuthStore((state) => state.user);
  const [confirmReset, setConfirmReset] = useState(false);

  const resetDemo = async () => {
    const { resetDb } = await import('../services/mocks/db');
    resetDb();
    setConfirmReset(false);
    toast.success('Demo data reset. Sign in again to continue.');
    useAuthStore.getState().clearSession();
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Profile" description="Your account details and workspace preferences." />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Account information" />
          <CardBody>
            <div className="flex items-center gap-4">
              <Avatar user={user} size="lg" />
              <div>
                <p className="text-base font-semibold text-slate-900 dark:text-white">
                  {user?.name}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
              </div>
              <RoleBadge role={user?.role} className="ml-auto" />
            </div>

            <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 dark:border-slate-800">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">User ID</dt>
                <dd className="mt-1 break-all font-mono text-xs text-slate-700 dark:text-slate-300">
                  {user?.id || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Role</dt>
                <dd className="mt-1 text-sm text-slate-700 dark:text-slate-300">{user?.role}</dd>
              </div>
            </dl>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Security" />
          <CardBody className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="rounded-lg bg-emerald-50 p-2 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                  Secure session
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Authentication is handled by HTTP-only cookies. No access token is stored in
                  browser storage.
                </p>
              </div>
            </div>
            <p className="border-t border-slate-100 pt-4 text-xs text-slate-400 dark:border-slate-800">
              Session checked {formatDate(new Date(), { hour: 'numeric', minute: '2-digit' })}
            </p>
          </CardBody>
        </Card>

        {isMockMode && (
          <Card className="lg:col-span-3">
            <CardHeader title="Demo environment" description="This section is only visible in mock mode." />
            <CardBody className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                The mock server stores tickets and comments in this browser. Resetting restores
                the original seed data and signs you out.
              </p>
              <Button variant="secondary" icon={RotateCcw} onClick={() => setConfirmReset(true)}>
                Reset demo data
              </Button>
            </CardBody>
          </Card>
        )}
      </div>

      <ConfirmationModal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={resetDemo}
        title="Reset demo data?"
        description="All tickets, comments and accounts you created in this browser will be removed."
        confirmLabel="Reset data"
        variant="danger"
      />
    </div>
  );
}
