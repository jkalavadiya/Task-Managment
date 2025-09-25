import admin from "firebase-admin";

function decodeBase64(b?: string | null) {
    if (!b) return null;
    try {
        return Buffer.from(b, "base64").toString("utf8");
    } catch (e) {
        return null;
    }
}

function cleanPrivateKey(raw?: string | null) {
    if (!raw) return null;

    let key = String(raw);

    // Remove surrounding quotes if accidentally included
    if (
        (key.startsWith('"') && key.endsWith('"')) ||
        (key.startsWith("'") && key.endsWith("'"))
    ) {
        key = key.slice(1, -1);
    }

    // Replace literal \n sequences with actual newlines
    key = key.replace(/\\n/g, "\n");

    // Remove stray carriage returns
    key = key.replace(/\r/g, "");

    // Trim whitespace
    key = key.trim();

    return key;
}

function assertEnvVars() {
    const missing: string[] = [];
    if (!process.env.FIREBASE_PROJECT_ID) missing.push("FIREBASE_PROJECT_ID");
    if (!process.env.FIREBASE_CLIENT_EMAIL)
        missing.push("FIREBASE_CLIENT_EMAIL");
    if (
        !process.env.FIREBASE_PRIVATE_KEY &&
        !process.env.FIREBASE_PRIVATE_KEY_BASE64
    )
        missing.push("FIREBASE_PRIVATE_KEY or FIREBASE_PRIVATE_KEY_BASE64");
    if (missing.length) {
        console.error("Missing Firebase admin env vars:", missing);
        throw new Error(`Missing env vars: ${missing.join(", ")}`);
    }
}

if (!admin.apps.length) {
    assertEnvVars();

    const projectId = process.env.FIREBASE_PROJECT_ID!;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL!;

    // Prefer base64 env if present (recommended on Windows)
    const maybeBase64 = process.env.FIREBASE_PRIVATE_KEY_BASE64;
    const rawFromBase64 = maybeBase64 ? decodeBase64(maybeBase64) : null;
    const rawKey = rawFromBase64 ?? process.env.FIREBASE_PRIVATE_KEY;

    const cleanedKey = cleanPrivateKey(rawKey);

    // Quick validation
    if (
        !cleanedKey ||
        !cleanedKey.includes("BEGIN PRIVATE KEY") ||
        !cleanedKey.includes("END PRIVATE KEY")
    ) {
        console.error(
            "Private key validation failed. Key preview (first 80 chars):",
            (cleanedKey || "").slice(0, 80)
        );
        throw new Error(
            "FIREBASE_PRIVATE_KEY appears malformed. Use FIREBASE_PRIVATE_KEY (with \\n escapes) or FIREBASE_PRIVATE_KEY_BASE64 (base64-encoded private_key)."
        );
    }

    try {
        admin.initializeApp({
            credential: admin.credential.cert({
                projectId,
                clientEmail,
                privateKey: cleanedKey,
            }),
            databaseURL: process.env.FIREBASE_DATABASE_URL,
        });
        console.log("✅ firebase-admin initialized");
    } catch (e) {
        console.error("firebase-admin initializeApp error (full):", e);
        throw e;
    }
}

export const adminAuth = admin.auth();
export const adminDb = admin.firestore();
