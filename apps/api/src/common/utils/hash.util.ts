import * as crypto from 'crypto';

/**
 * Hash a password using Argon2id (via crypto - simplified implementation)
 * Note: For production Argon2, integrate @nestjs/passport with argon2 strategy
 * @param password - Plain text password
 * @returns Object containing hash and salt
 */
export async function HashPassword(password: string): Promise<{ hash: string; salt: string }> {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return { hash, salt };
}

/**
 * Compare a plain password against a hashed password
 * @param password - Plain text password
 * @param hashedPassword - Stored hash (format: salt:hash or just hash)
 * @returns Promise<boolean>
 */
export async function CompareHash(password: string, hashedPassword: string): Promise<boolean> {
  // Format expected: "salt:hash"
  const parts = hashedPassword.split(':');
  if (parts.length === 2) {
    const [salt, storedHash] = parts;
    const computed = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
    return computed === storedHash;
  }
  // If no salt prefix, assume it's just the hash
  const computed = crypto.pbkdf2Sync(password, hashedPassword, 100000, 64, 'sha512').toString('hex');
  return computed === hashedPassword;
}
