import { Workspace } from '../models/Workspace.js';
import { generateAccessToken, hashAccessToken } from '../utils/crypto.js';

export async function createGuestWorkspace({ label } = {}) {
  const token = generateAccessToken();
  const tokenHash = hashAccessToken(token);

  const workspace = await Workspace.create({
    tokenHash,
    ...(label ? { label } : {}),
  });

  return {
    workspace: workspace.toJSON(),
    token,
  };
}
