import { createHash } from 'node:crypto'
import { db } from '~/db'

export { db }

/**
 * Hash a token using SHA-256 for secure storage.
 * The raw token is sent to the user; the hash is stored in the DB.
 */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

/**
 * Generate a cryptographically random token for magic links / verification.
 */
export function generateToken(): string {
  return crypto.randomUUID()
}
