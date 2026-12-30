import { z } from 'zod';
import { LIST_STATUSES } from '../models/Board.js';
import { objectIdSchema, versionSchema } from './boardSchemas.js';

export const listParamsSchema = z.object({
  boardId: objectIdSchema,
  listId: z.string().trim().min(1).max(100),
});

export const createListBodySchema = z.object({
  version: versionSchema,
  title: z.string().trim().min(1, 'List title is required').max(80),
  status: z.enum(LIST_STATUSES).optional().default('custom'),
});

export const updateListBodySchema = z
  .object({
    version: versionSchema,
    title: z.string().trim().min(1).max(80).optional(),
    status: z.enum(LIST_STATUSES).optional(),
  })
  .refine((data) => data.title !== undefined || data.status !== undefined, {
    message: 'At least one field (title or status) must be provided.',
  });

export const deleteListBodySchema = z.object({
  version: versionSchema,
});
