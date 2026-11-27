import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Button from '../common/Button';
import { FormField, Input, Select, Textarea } from '../common/FormFields';
import { CATEGORY_OPTIONS, PRIORITY_OPTIONS } from '../../constants/tickets';
import { ticketSchema } from '../../validators/ticket';

const defaults = {
  title: '',
  description: '',
  category: '',
  priority: 'MEDIUM',
};

export default function TicketForm({
  initialValues,
  onSubmit,
  onCancel,
  submitLabel = 'Create ticket',
  showCancel = false,
}) {
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ticketSchema),
    defaultValues: defaults,
  });

  useEffect(() => {
    if (initialValues) {
      reset({
        title: initialValues.title || '',
        description: initialValues.description || '',
        category: initialValues.category || '',
        priority: initialValues.priority || 'MEDIUM',
      });
    }
  }, [initialValues, reset]);

  const descriptionLength = watch('description')?.length || 0;

  const submit = async (values) => {
    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch {
      // Mutation pages surface the API error via a toast.
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-5" noValidate>
      <FormField label="Title" htmlFor="ticket-title" required error={errors.title?.message}>
        <Input
          id="ticket-title"
          placeholder="Briefly describe the issue"
          error={errors.title}
          {...register('title')}
        />
      </FormField>

      <FormField
        label="Description"
        htmlFor="ticket-description"
        required
        error={errors.description?.message}
        hint={`${descriptionLength}/5000 characters — include steps to reproduce and any error messages.`}
      >
        <Textarea
          id="ticket-description"
          placeholder="Tell us what happened and what you expected to happen…"
          error={errors.description}
          {...register('description')}
        />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Category" htmlFor="ticket-category" required error={errors.category?.message}>
          <Select id="ticket-category" error={errors.category} {...register('category')}>
            <option value="">Select a category</option>
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FormField>

        {initialValues ? (
          <FormField
            label="Priority"
            htmlFor="ticket-priority"
            hint="Priority can only be changed by an administrator."
          >
            <input type="hidden" {...register('priority')} />
            <Select id="ticket-priority" value={watch('priority')} disabled>
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FormField>
        ) : (
          <FormField label="Priority" htmlFor="ticket-priority" required error={errors.priority?.message}>
            <Select id="ticket-priority" error={errors.priority} {...register('priority')}>
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FormField>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5 dark:border-slate-800">
        <Button type="submit" loading={submitting}>
          {submitLabel}
        </Button>
        {showCancel && (
          <Button type="button" variant="secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
