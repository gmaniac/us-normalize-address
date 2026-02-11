import { createHash } from 'crypto';

/**
 * Computes a SHA1 hash of the given string.
 * Returns the hash as a lowercase hexadecimal string.
 */
export function sha1(data: string): string {
  return createHash('sha1').update(data).digest('hex');
}
