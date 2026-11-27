import { CheckCircle2, Headphones, LifeBuoy, ShieldCheck } from 'lucide-react';

import { appName, isMockMode } from '../../config';

const highlights = [
  'Track every request from submission to resolution',
  'Prioritise urgent work with clear status workflows',
  'Keep users informed with comments and activity history',
];

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="flex min-h-screen bg-white dark:bg-slate-950">
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-brand-600 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-brand-800/50 blur-2xl" />

        <div className="relative flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
            <Headphones className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold tracking-tight">{appName}</span>
        </div>

        <div className="relative max-w-lg">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight">
            Support that stays organised.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-brand-100">
            A focused workspace for your team and your customers — every ticket, response and
            update in one place.
          </p>

          <ul className="mt-8 space-y-3">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-brand-50">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-200" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-6 text-xs text-brand-100">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" /> Secure sessions
          </span>
          <span className="inline-flex items-center gap-2">
            <LifeBuoy className="h-4 w-4" /> Built for support teams
          </span>
        </div>
      </div>

      <div className="flex w-full flex-col lg:w-1/2">
        <div className="flex items-center gap-2 px-6 py-6 lg:hidden">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Headphones className="h-5 w-5" />
          </span>
          <span className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
            {appName}
          </span>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 py-8 sm:px-12">
          <div className="w-full max-w-md">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {title}
            </h1>
            <p className="mb-8 mt-2 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
            {children}
            {isMockMode && (
              <p className="mt-8 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                Demo mode is active. Data is stored locally in your browser and can be reset from
                the Profile page.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
