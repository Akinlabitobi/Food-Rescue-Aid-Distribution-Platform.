"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.HashPassword = HashPassword;
exports.CompareHash = CompareHash;
const crypto = __importStar(require("crypto"));
/**
 * Hash a password using Argon2id (via crypto - simplified implementation)
 * Note: For production Argon2, integrate @nestjs/passport with argon2 strategy
 * @param password - Plain text password
 * @returns Object containing hash and salt
 */
async function HashPassword(password) {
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
async function CompareHash(password, hashedPassword) {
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
