import { createHash } from 'node:crypto';

export const screens = ['feed', 'profile', 'credits', 'privacy'];

export function screenshotVersion(bytes) {
  return createHash('sha256').update(bytes).digest('hex').slice(0, 12);
}
