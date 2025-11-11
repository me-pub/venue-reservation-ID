import { scryptSync, randomBytes } from 'crypto'

/**
 * Hash a password using scrypt
 * @param password - The plain text password
 * @returns The hashed password with salt (format: salt$hash)
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 32).toString('hex')
  return `${salt}$${hash}`
}

/**
 * Verify a password against a hash
 * @param password - The plain text password to verify
 * @param hash - The stored hash (format: salt$hash)
 * @returns True if password matches, false otherwise
 */
export function verifyPassword(password: string, hash: string): boolean {
  const [salt, storedHash] = hash.split('$')
  if (!salt || !storedHash) return false
  
  const computed = scryptSync(password, salt, 32).toString('hex')
  return computed === storedHash
}
