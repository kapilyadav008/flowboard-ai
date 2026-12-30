import { z } from 'zod';
import { LIST_STATUSES } from '../models/Board.js';

export const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Must be a valid ID');

export const versionSchema = z.number().int().min(1);

export const boardIdParamsSchema = z.object({
  boardId: objectIdSchema,
});

export const createWorkspaceBodySchema = z
  .object({
    label: z.string().trim().min(1).max(100).optional(),
  })
  .optional()
  .default({});

export const createBoardBodySchema = z.object({
  title: z.string().trim().min(1, 'Board title is required').max(120),
  description: z.string().trim().max(1000).optional().default(''),
  lists: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(80),
        status: z.enum(LIST_STATUSES).optional().default('custom'),
      })
    )
    .max(20)
    .optional(),
});

export const updateBoardBodySchema = z
  .object({
    version: versionSchema,
    title: z.string().trim().min(1).max(120).optional(),
    description: z.string().trim().max(1000).optional(),
  })
  .refine((data) => data.title !== undefined || data.description !== undefined, {
    message: 'At least one field (title or description) must be provided.',
  });

export const deleteBoardQuerySchema = z.object({
  version: z.coerce.number().int().min(1).optional(),
});
