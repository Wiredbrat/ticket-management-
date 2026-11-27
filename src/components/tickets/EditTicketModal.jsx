import { useEffect } from 'react';
import { X } from 'lucide-react';

import { Card } from '../common/Card';
import TicketForm from './TicketForm';

export default function EditTicketModal({ open, ticket, onClose, onSave, saving }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !ticket) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-8">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="fixed inset-0 cursor-default bg-slate-950/50 backdrop-blur-sm"
      />
      <Card className="relative my-auto w-full max-w-2xl shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Edit ticket</h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Only the ticket fields below can be changed.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">
          <TicketForm
            initialValues={ticket}
            onSubmit={onSave}
            onCancel={onClose}
            submitLabel="Save changes"
            showCancel
          />
          {saving && (
            <p className="mt-3 text-xs text-slate-400">Saving changes…</p>
          )}
        </div>
      </Card>
    </div>
  );
}
