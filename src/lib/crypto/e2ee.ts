/**
 * Client-Side Authenticated Encryption (AES-GCM 256-bit)
 * Uses Web Crypto API for secure in-browser encryption and decryption.
 *
 * Requirements:
 * - Client-side encryption before media leaves device.
 * - Authenticated encryption (AES-GCM with 12-byte random IV).
 * - Key derived using PBKDF2 (100,000 iterations, SHA-256).
 * - Key kept only in memory / sessionStorage (never sent to server/Drive).
 * - Secure memory cleanup on room exit.
 */

const SALT = new TextEncoder().encode("Tanvir_Subhana_Sanctuary_Salt_2026_Secure");
let activeKey: CryptoKey | null = null;
const activeBlobUrls: string[] = [];

/**
 * Computes SHA-256 hash of an ArrayBuffer for content deduplication & integrity
 */
export async function computeSha256(buffer: ArrayBuffer): Promise<string> {
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Derives a 256-bit AES-GCM key from the secret room passphrase using PBKDF2
 */
export async function getOrCreateEncryptionKey(passphrase = "forever1912"): Promise<CryptoKey> {
  if (activeKey) return activeKey;

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(passphrase),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );

  activeKey = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: SALT,
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );

  return activeKey;
}

/**
 * Encrypts a plaintext string with AES-GCM 256
 */
export async function encryptText(
  plainText: string,
  passphrase = "forever1912"
): Promise<{ ciphertext: string; iv: string }> {
  const key = await getOrCreateEncryptionKey(passphrase);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plainText);

  const cipherBuffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoded
  );

  return {
    ciphertext: bufferToBase64(cipherBuffer),
    iv: bufferToBase64(iv.buffer as ArrayBuffer),
  };
}

/**
 * Decrypts an AES-GCM 256 ciphertext string
 */
export async function decryptText(
  ciphertext: string,
  iv: string,
  passphrase = "forever1912"
): Promise<string> {
  try {
    const key = await getOrCreateEncryptionKey(passphrase);
    const cipherBuffer = base64ToBuffer(ciphertext);
    const ivBuffer = base64ToBuffer(iv);

    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: new Uint8Array(ivBuffer) },
      key,
      cipherBuffer
    );

    return new TextDecoder().decode(decrypted);
  } catch (err) {
    console.error("Text decryption error:", err);
    return "[Decryption failed: protected message]";
  }
}

/**
 * Encrypts a media file (Blob / File) client-side before transmission
 */
export async function encryptMediaBlob(
  blob: Blob,
  passphrase = "forever1912"
): Promise<{
  encryptedBlob: Blob;
  iv: string;
  originalMimeType: string;
  contentHash: string;
}> {
  const key = await getOrCreateEncryptionKey(passphrase);
  const arrayBuffer = await blob.arrayBuffer();
  const contentHash = await computeSha256(arrayBuffer);

  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    arrayBuffer
  );

  const encryptedBlob = new Blob([encryptedBuffer], { type: "application/octet-stream" });

  return {
    encryptedBlob,
    iv: bufferToBase64(iv.buffer as ArrayBuffer),
    originalMimeType: blob.type || "application/octet-stream",
    contentHash,
  };
}

/**
 * Decrypts an encrypted media blob in memory and returns a temporary Object URL
 */
export async function decryptMediaBlobToUrl(
  encryptedBlob: Blob,
  iv: string,
  originalMimeType: string,
  passphrase = "forever1912"
): Promise<string> {
  const key = await getOrCreateEncryptionKey(passphrase);
  const encryptedBuffer = await encryptedBlob.arrayBuffer();
  const ivBuffer = base64ToBuffer(iv);

  const decryptedBuffer = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: new Uint8Array(ivBuffer) },
    key,
    encryptedBuffer
  );

  const decryptedBlob = new Blob([decryptedBuffer], { type: originalMimeType });
  const objectUrl = URL.createObjectURL(decryptedBlob);
  activeBlobUrls.push(objectUrl);
  return objectUrl;
}

/**
 * Decrypts an encrypted buffer (ArrayBuffer, Uint8Array, or Node Buffer) in memory.
 * Works uniformly in both Node.js server environments and client browsers.
 */
export async function decryptMediaBuffer(
  encryptedBuffer: ArrayBuffer | Uint8Array,
  ivBase64: string,
  passphrase = "forever1912"
): Promise<ArrayBuffer> {
  const key = await getOrCreateEncryptionKey(passphrase);
  const ivBuffer = base64ToBuffer(ivBase64);

  const sourceBuffer: BufferSource =
    encryptedBuffer instanceof Uint8Array
      ? (encryptedBuffer.buffer.slice(
          encryptedBuffer.byteOffset,
          encryptedBuffer.byteOffset + encryptedBuffer.byteLength
        ) as ArrayBuffer)
      : (encryptedBuffer as ArrayBuffer);

  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: new Uint8Array(ivBuffer) },
    key,
    sourceBuffer
  );

  return decrypted;
}

/**
 * Helper to wipe all temporary decrypted media URLs and clear in-memory encryption keys on exit
 */
export function cleanupSessionCrypto(): void {
  activeKey = null;
  while (activeBlobUrls.length > 0) {
    const url = activeBlobUrls.pop();
    if (url) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // ignore
      }
    }
  }
}

function bufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBuffer(base64: string): ArrayBuffer {
  if (typeof Buffer !== "undefined") {
    const buf = Buffer.from(base64, "base64");
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

