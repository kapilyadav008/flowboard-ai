import { z } from 'zod';
import { CARD_PRIORITIES } from '../models/Board.js';
import { objectIdSchema, versionSchema } from './boardSchemas.js';

const nullableDateSchema = z
  .union([z.string().datetime({ offset: true }), z.string().date(), z.null()])
  .transform((val) => (val === null ? null : new Date(val)));

export const cardParamsSchema = z.object({
  boardId: objectIdSchema,
  listId: z.string().trim().min(1).max(100),
  cardId: z.string().trim().min(1).max(100),
});

export const createCardBodySchema = z.object({
  version: versionSchema,
  title: z.string().trim().min(1, 'Card title is required').max(160),
  description: z.string().trim().max(4000).optional().default(''),
  priority: z.enum(CARD_PRIORITIES).optional().default('medium'),
  dueDate: nullableDateSchema.optional().default(null),
});

export const updateCardBodySchema = z
  .object({
    version: versionSchema,
    title: z.string().trim().min(1).max(160).optional(),
    description: z.string().trim().max(4000).optional(),
    priority: z.enum(CARD_PRIORITIES).optional(),
    dueDate: nullableDateSchema.optional(),
  })
  .refine(
    (data) =>
      data.title !== undefined ||
      data.description !== undefined ||
      data.priority !== undefined ||
      data.dueDate !== undefined,
    {
      message: 'At least one card field must be provided.',
    }
  );

export const deleteCardBodySchema = z.object({
  version: versionSchema,
});

export const moveCardParamsSchema = z.object({
  boardId: objectIdSchema,
  cardId: z.string().trim().min(1).max(100),
});

export const moveCardBodySchema = z.object({
  sourceListId: z.string().trim().min(1).max(100),
  targetListId: z.string().trim().min(1).max(100),
  targetIndex: z.number().int().min(0),
  version: versionSchema,
});
