import crypto from 'crypto';

// Get the encryption key from environment variable
// PROD: Must be a 32-byte (64 char hex) string
const ENCRYPTION_KEY_HEX = process.env.ENCRYPTION_KEY;
const ALGORITHM = 'aes-256-gcm';

export function encrypt(text: string): string {
    if (!ENCRYPTION_KEY_HEX) {
        throw new Error("ENCRYPTION_KEY is not defined in environment variables");
    }

    const key = Buffer.from(ENCRYPTION_KEY_HEX, 'hex');
    if (key.length !== 32) {
        throw new Error(`Invalid ENCRYPTION_KEY length. Expected 32 bytes (64 hex chars), got ${key.length}`);
    }

    const iv = crypto.randomBytes(16); // Initialization Vector
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag().toString('hex');

    // Format: iv:authTag:encrypted
    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

export function decrypt(text: string): string {
    if (!ENCRYPTION_KEY_HEX) {
        throw new Error("ENCRYPTION_KEY is not defined in environment variables");
    }

    const key = Buffer.from(ENCRYPTION_KEY_HEX, 'hex');
    const parts = text.split(':');
    if (parts.length !== 3) {
        throw new Error("Invalid encrypted text format. Expected iv:authTag:encrypted");
    }

    const [ivHex, authTagHex, encryptedHex] = parts;

    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);

    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
}

/**
 * Checks if a string looks like it's encrypted with our format.
 * Useful to avoid double-encrypting or attempting to decrypt plain text.
 * Heuristic: 3 parts separated by colons, IV part corresponds to 16 bytes (32 hex chars).
 */
export function isEncrypted(text: string): boolean {
    if (!text || typeof text !== 'string') return false;
    const parts = text.split(':');
    return parts.length === 3 && parts[0].length === 32;
}

/**
 * Generates an HMAC SHA-256 signature for a payload.
 */
export function generateHMAC(payload: string, secret: string): string {
    return crypto.createHmac('sha256', secret).update(payload).digest('hex');
}

/**
 * Verifies an HMAC signature securely (constant time comparison).
 */
export function verifyHMAC(payload: string, signature: string, secret: string): boolean {
    const expected = generateHMAC(payload, secret);
    const expectedBuffer = Buffer.from(expected);
    const signatureBuffer = Buffer.from(signature);

    if (expectedBuffer.length !== signatureBuffer.length) {
        return false;
    }

    return crypto.timingSafeEqual(expectedBuffer, signatureBuffer);
}
