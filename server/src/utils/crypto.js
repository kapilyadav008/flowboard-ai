import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

const TOKEN_BYTE_LENGTH = 32;

export function generateAccessToken() {
  return randomBytes(TOKEN_BYTE_LENGTH).toString('base64url');
}

export function hashAccessToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

export function hashesMatch(hashA, hashB) {
  const bufA = Buffer.from(hashA, 'hex');
  const bufB = Buffer.from(hashB, 'hex');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}
