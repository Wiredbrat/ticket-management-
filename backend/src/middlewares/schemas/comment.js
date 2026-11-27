import { z } from 'zod';

export const createCommentSchema = z
  .object({
    message: z.string().trim().min(1).max(2000),
  })
  .strip();
