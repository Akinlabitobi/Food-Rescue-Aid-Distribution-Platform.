/**
 * Hash a password using Argon2id (via crypto - simplified implementation)
 * Note: For production Argon2, integrate @nestjs/passport with argon2 strategy
 * @param password - Plain text password
 * @returns Object containing hash and salt
 */
export declare function HashPassword(password: string): Promise<{
    hash: string;
    salt: string;
}>;
/**
 * Compare a plain password against a hashed password
 * @param password - Plain text password
 * @param hashedPassword - Stored hash (format: salt:hash or just hash)
 * @returns Promise<boolean>
 */
export declare function CompareHash(password: string, hashedPassword: string): Promise<boolean>;
