import { Workspace } from '../models/Workspace.js';
import { AppError } from '../utils/AppError.js';
import { hashAccessToken, hashesMatch } from '../utils/crypto.js';

function extractBearerToken(authHeader) {
  if (!authHeader || typeof authHeader !== 'string') {
    return null;
  }
  const [scheme, token] = authHeader.trim().split(/\s+/);
  if (scheme !== 'Bearer' || !token) {
    return null;
  }
  return token;
}

export async function authWorkspace(req, _res, next) {
  const token = extractBearerToken(req.headers.authorization);
  if (!token) {
    throw new AppError(401, 'UNAUTHORIZED', 'Missing or malformed workspace access token.');
  }

  const tokenHash = hashAccessToken(token);
  const workspace = await Workspace.findOne({ tokenHash }).select('+tokenHash');

  if (!workspace || !hashesMatch(tokenHash, workspace.tokenHash)) {
    throw new AppError(401, 'UNAUTHORIZED', 'Invalid workspace access token.');
  }

  req.workspace = workspace;
  next();
}
