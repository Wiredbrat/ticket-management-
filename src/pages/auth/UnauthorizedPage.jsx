import { Link } from 'react-router-dom';
import { ShieldX } from 'lucide-react';

import Button from '../../components/common/Button';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { useAuthStore } from '../../store/authStore';
import { homePathForRole } from '../../constants/roles';

export default function UnauthorizedPage() {
  useDocumentTitle('Unauthorized');
  const user = useAuthStore((state) => state.user);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <span className="rounded-full bg-rose-50 p-4 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
        <ShieldX className="h-7 w-7" />
      </span>
      <h1 className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">
        You don't have access to this page
      </h1>
      <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
        Your current role doesn't permit this action. Return to your workspace or contact an
        administrator if you need access.
      </p>
      <Link to={homePathForRole(user?.role)} className="mt-6">
        <Button>Go to dashboard</Button>
      </Link>
    </div>
  );
}
