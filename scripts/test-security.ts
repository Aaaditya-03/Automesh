
import { encrypt, decrypt, isEncrypted, generateHMAC, verifyHMAC } from "../src/lib/security";

// Mock Env
process.env.ENCRYPTION_KEY = "0000000000000000000000000000000000000000000000000000000000000000"; // 32 bytes hex = 64 chars

function runTests() {
    console.log("🔒 Running Security Tests...\n");

    // 1. Encryption Roundtrip
    const secret = "sk_test_123456789";
    const encrypted = encrypt(secret);
    console.log(`[AES] Encrypted: ${encrypted}`);

    if (!isEncrypted(encrypted)) {
        throw new Error("isEncrypted failed to identify encrypted string");
    }

    const decrypted = decrypt(encrypted);
    console.log(`[AES] Decrypted: ${decrypted}`);

    if (decrypted !== secret) {
        throw new Error("Decryption failed to match original secret");
    }
    console.log("✅ Encryption/Decryption Success");

    // 2. HMAC Verification
    const payload = JSON.stringify({ event: "foo", data: 123 });
    const hmacSecret = "my-webhook-secret";
    const signature = generateHMAC(payload, hmacSecret); // Generate valid signature
    console.log(`\n[HMAC] Payload: ${payload}`);
    console.log(`[HMAC] Signature: ${signature}`);

    const isValid = verifyHMAC(payload, signature, hmacSecret);
    if (!isValid) {
        throw new Error("HMAC Verification failed for valid signature");
    }

    const isInvalid = verifyHMAC(payload, "invalid_sig", hmacSecret);
    if (isInvalid) {
        throw new Error("HMAC Verification passsed for INVALID signature");
    }

    console.log("✅ HMAC Verification Success");
}

runTests();
