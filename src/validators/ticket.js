import { z } from 'zod';

import { CATEGORIES, PRIORITIES } from '../constants/tickets';

export const ticketSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, 'Title must be at least 5 characters')
    .max(150, 'Title must be 150 characters or fewer'),
  description: z
    .string()
    .trim()
    .min(20, 'Description must be at least 20 characters')
    .max(5000, 'Description must be 5000 characters or fewer'),
  category: z.enum(CATEGORIES, { errorMap: () => ({ message: 'Select a category' }) }),
  priority: z.enum(PRIORITIES, { errorMap: () => ({ message: 'Select a priority' }) }),
});
