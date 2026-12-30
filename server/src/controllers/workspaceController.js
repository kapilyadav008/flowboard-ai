import { createGuestWorkspace } from '../services/workspaceService.js';

export async function createWorkspace(req, res) {
  const result = await createGuestWorkspace(req.validated.body);
  res.status(201).json({
    success: true,
    data: result,
  });
}

export function getCurrentWorkspace(req, res) {
  res.status(200).json({
    success: true,
    data: req.workspace.toJSON(),
  });
}
