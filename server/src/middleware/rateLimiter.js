import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

function createRateLimitResponse(message) {
  return {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message,
    },
  };
}

export const apiRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => env.NODE_ENV === 'test',
  message: createRateLimitResponse('Too many requests. Please try again later.'),
});

export const workspaceCreateRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.WORKSPACE_CREATE_RATE_LIMIT_MAX,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => env.NODE_ENV === 'test',
  message: createRateLimitResponse('Too many workspaces created. Please try again later.'),
});

export const aiSummaryRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.AI_SUMMARY_RATE_LIMIT_MAX,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => env.NODE_ENV === 'test',
  message: createRateLimitResponse('Too many AI summary requests. Please try again later.'),
});
