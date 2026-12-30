import { Router } from 'express';
import { createWorkspace, getCurrentWorkspace } from '../controllers/workspaceController.js';
import { authWorkspace } from '../middleware/authWorkspace.js';
import { validate } from '../middleware/validate.js';
import { workspaceCreateRateLimiter } from '../middleware/rateLimiter.js';
import { createWorkspaceBodySchema } from '../schemas/boardSchemas.js';

const router = Router();

router.post(
  '/',
  workspaceCreateRateLimiter,
  validate({ body: createWorkspaceBodySchema }),
  createWorkspace
);

router.get('/me', authWorkspace, getCurrentWorkspace);

export default router;
