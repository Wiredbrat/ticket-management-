import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Send } from 'lucide-react';

import Avatar from '../common/Avatar';
import Button from '../common/Button';
import { FormField, Textarea } from '../common/FormFields';
import { commentSchema } from '../../validators/comment';

export default function CommentForm({ user, onSubmit, submitting = false }) {
  const [localSubmitting, setLocalSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(commentSchema), defaultValues: { message: '' } });

  const submit = async (values) => {
    setLocalSubmitting(true);
    try {
      await onSubmit(values);
      reset({ message: '' });
    } catch {
      // The page displays the API error via a toast.
    } finally {
      setLocalSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="flex gap-3" noValidate>
      <Avatar user={user} className="hidden sm:inline-flex" />
      <div className="min-w-0 flex-1">
        <FormField label="Add a comment" htmlFor="comment-message" error={errors.message?.message}>
          <Textarea
            id="comment-message"
            rows={3}
            placeholder="Write a response or add more context…"
            error={errors.message}
            {...register('message')}
          />
        </FormField>
        <div className="mt-3 flex justify-end">
          <Button type="submit" size="sm" icon={Send} loading={submitting || localSubmitting}>
            Post comment
          </Button>
        </div>
      </div>
    </form>
  );
}
