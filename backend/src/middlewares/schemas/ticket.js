import { z } from 'zod';

import {
  CATEGORY_VALUES,
  PRIORITY_VALUES,
  STATUS_VALUES,
} from '../../config/constants/tickets.js';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');

// The UI sends every filter field, using "" for "not selected". Treat that as
// an omitted value instead of an invalid enum/date so list endpoints stay
// tolerant of form-style query strings.
const optionalFilter = (schema) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional());

export const ticketIdSchema = z.object({ ticketId: objectId }).strip();

export const createTicketSchema = z
  .object({
    title: z.string().trim().min(3).max(140),
    description: z.string().trim().min(10).max(5000),
    category: z.enum(CATEGORY_VALUES),
    priority: z.enum(PRIORITY_VALUES).optional(),
  })
  .strip();

export const updateTicketSchema = z
  .object({
    title: z.string().trim().min(3).max(140).optional(),
    description: z.string().trim().min(10).max(5000).optional(),
    category: z.enum(CATEGORY_VALUES).optional(),
  })
  .strip()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field must be provided',
  });

export const statusSchema = z
  .object({ status: z.enum(STATUS_VALUES) })
  .strip();

export const prioritySchema = z
  .object({ priority: z.enum(PRIORITY_VALUES) })
  .strip();

export const assignSchema = z
  .object({
    assigneeId: objectId.nullable(),
  })
  .strip();

export const ticketQuerySchema = z
  .object({
    search: optionalFilter(z.string().trim().max(120)),
    status: optionalFilter(z.enum(STATUS_VALUES)),
    priority: optionalFilter(z.enum(PRIORITY_VALUES)),
    category: optionalFilter(z.enum(CATEGORY_VALUES)),
    assignedTo: optionalFilter(objectId),
    dateFrom: optionalFilter(isoDate),
    dateTo: optionalFilter(isoDate),
    sortBy: z
      .enum(['createdAt', 'updatedAt', 'title', 'status', 'priority'])
      .default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
  })
  .strip();
