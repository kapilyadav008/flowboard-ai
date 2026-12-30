import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import workspaceRoutes from './workspaceRoutes.js';
import boardRoutes from './boardRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/workspaces', workspaceRoutes);
router.use('/boards', boardRoutes);

export default router;
