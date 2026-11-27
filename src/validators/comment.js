import { z } from 'zod';

export const commentSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Write a comment before submitting')
    .max(2000, 'Comment must be 2000 characters or fewer'),
});
