import { forwardRef } from 'react';

import { cn } from '../../utils/cn';

export function FormField({ label, error, hint, required, htmlFor, children, className }) {
  return (
    <div className={className}>
      {label && (
        <label className="form-label" htmlFor={htmlFor}>
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export const Input = forwardRef(function Input({ error, className, ...props }, ref) {
  return <input ref={ref} className={cn('form-input', error && 'form-input-error', className)} {...props} />;
});

export const Textarea = forwardRef(function Textarea(
  { error, className, rows = 6, ...props },
  ref,
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cn('form-input resize-y', error && 'form-input-error', className)}
      {...props}
    />
  );
});

export const Select = forwardRef(function Select({ error, className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={cn(
        'form-input cursor-pointer appearance-none pr-8',
        error && 'form-input-error',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
});
