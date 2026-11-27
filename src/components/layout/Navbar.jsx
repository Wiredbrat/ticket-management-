import { useLocation } from 'react-router-dom';
import { LogOut, Menu } from 'lucide-react';

import Avatar from '../common/Avatar';
import ThemeToggle from '../common/ThemeToggle';
import { RoleBadge } from '../common/Badge';
import { isMockMode } from '../../config';

const segments = {
  user: 'User',
  admin: 'Admin',
  dashboard: 'Dashboard',
  tickets: 'Tickets',
  create: 'Create Ticket',
  profile: 'Profile',
};

function breadcrumb(pathname) {
  return pathname
    .split('/')
    .filter(Boolean)
    .map((segment) => {
      if (/^[a-zA-Z0-9_-]+$/.test(segment) && segment.length > 15) return 'Ticket details';
      return segments[segment] || segment.replace(/-/g, ' ');
    });
}

export default function Navbar({ user, onMenuClick, onLogout }) {
  const location = useLocation();
  const trail = breadcrumb(location.pathname);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="min-w-0 flex-1">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
          {trail.map((label, index) => (
            <span key={`${label}-${index}`} className="flex items-center gap-1.5">
              {index > 0 && <span className="text-slate-300 dark:text-slate-600">/</span>}
              <span
                className={
                  index === trail.length - 1
                    ? 'truncate font-medium capitalize text-slate-900 dark:text-white'
                    : 'truncate text-slate-400 dark:text-slate-500'
                }
              >
                {label}
              </span>
            </span>
          ))}
        </nav>
      </div>

      {isMockMode && (
        <span className="hidden rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-amber-700 ring-1 ring-inset ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30 sm:inline-flex">
          Demo mode
        </span>
      )}

      <ThemeToggle />

      <div className="hidden items-center gap-2.5 border-l border-slate-200 pl-3 sm:flex dark:border-slate-700">
        <Avatar user={user} size="sm" />
        <div className="hidden min-w-0 md:block">
          <p className="truncate text-xs font-medium text-slate-800 dark:text-slate-100">
            {user?.name}
          </p>
          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
            {user?.email}
          </p>
        </div>
        <RoleBadge role={user?.role} className="hidden md:inline-flex" />
      </div>

      <button
        type="button"
        onClick={onLogout}
        aria-label="Log out"
        title="Log out"
        className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-400 sm:hidden"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </header>
  );
}
