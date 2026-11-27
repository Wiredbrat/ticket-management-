import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

import Button from '../components/common/Button';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <span className="rounded-full bg-brand-50 p-4 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
        <Compass className="h-7 w-7" />
      </span>
      <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
        404
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
        This page doesn't exist
      </h1>
      <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
        The link may be outdated, or the page may have moved.
      </p>
      <Link to="/" className="mt-6">
        <Button>Back to home</Button>
      </Link>
    </div>
  );
}
