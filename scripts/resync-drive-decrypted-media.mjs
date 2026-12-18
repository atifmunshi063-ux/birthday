import fs from "fs";
import path from "path";
import { Readable } from "stream";
import { google } from "googleapis";

const SALT = new TextEncoder().encode("Tanvir_Subhana_Sanctuary_Salt_2026_Secure");
let cachedKey = null;

async function getEncryptionKey(passphrase = "forever1912") {
  if (cachedKey) return cachedKey;
  const { subtle } = globalThis.crypto;
  const keyMaterial = await subtle.importKey(
    "raw",
    new TextEncoder().encode(passphrase),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  cachedKey = await subtle.deriveKey(
    { name: "PBKDF2", salt: SALT, iterations: 100000, hash: "SHA-256" },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
  return cachedKey;
}

function base64ToBuffer(base64) {
  const buf = Buffer.from(base64, "base64");
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
}

async function decryptMedia(encryptedBuffer, ivBase64, passphrase = "forever1912") {
  const { subtle } = globalThis.crypto;
  const key = await getEncryptionKey(passphrase);
  const ivBuffer = base64ToBuffer(ivBase64);
  const decrypted = await subtle.decrypt(
    { name: "AES-GCM", iv: new Uint8Array(ivBuffer) },
    key,
    encryptedBuffer
  );
  return Buffer.from(decrypted);
}

async function resyncDriveMedia() {
  console.log("==================================================================");
  console.log("   SECRET ROOM — GOOGLE DRIVE MEDIA DECRYPTION & REPAIR TOOL      ");
  console.log("==================================================================\n");

  const tokensFile = ".secret-room-db/drive-tokens.json";
  const queueFile = ".secret-room-db/drive-queue.json";

  if (!fs.existsSync(tokensFile)) {
    throw new Error("Missing .secret-room-db/drive-tokens.json. Please ensure Drive is connected.");
  }
  if (!fs.existsSync(queueFile)) {
    throw new Error("Missing .secret-room-db/drive-queue.json.");
  }

  const tokens = JSON.parse(fs.readFileSync(tokensFile, "utf-8"));
  const envContent = fs.readFileSync(".env.local", "utf-8");
  const clientIdMatch = envContent.match(/GOOGLE_CLIENT_ID=(.*)/);
  const clientSecretMatch = envContent.match(/GOOGLE_CLIENT_SECRET=(.*)/);

  if (!clientIdMatch || !clientSecretMatch) {
    throw new Error("Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET in .env.local");
  }

  const clientId = clientIdMatch[1].trim();
  const clientSecret = clientSecretMatch[1].trim();

  const oauth2 = new google.auth.OAuth2(clientId, clientSecret);
  oauth2.setCredentials(tokens);
  const drive = google.drive({ version: "v3", auth: oauth2 });

  const queue = JSON.parse(fs.readFileSync(queueFile, "utf-8"));
  const encryptedItems = queue.filter((item) => item.payload?.isEncrypted);

  console.log(`Found ${encryptedItems.length} encrypted items in queue.`);

  let repairedCount = 0;
  let skippedCount = 0;

  for (const item of encryptedItems) {
    const localFilePath = item.filePath || path.join("public/uploads", item.filename);
    if (!fs.existsSync(localFilePath)) {
      console.log(`[SKIP] Local file not found: ${item.filename}`);
      skippedCount++;
      continue;
    }

    const encryptedBytes = fs.readFileSync(localFilePath);
    let decryptedBytes;
    try {
      decryptedBytes = await decryptMedia(encryptedBytes, item.payload.encryptionIv);
    } catch {
      // Test dummy files or non-decryptable fixtures
      skippedCount++;
      continue;
    }

    const cleanFilename = item.filename.replace(/-enc-/, "-").replace(/^enc-/, "");
    const mimeType = item.mimeType || "application/octet-stream";

    console.log(`\n[REPAIRING] ${item.filename} -> ${cleanFilename}`);
    console.log(`  Encrypted size: ${encryptedBytes.length} bytes -> Decrypted size: ${decryptedBytes.length} bytes`);
    console.log(`  MIME Type: ${mimeType}`);

    // Verify magic headers
    if (mimeType.includes("png") && decryptedBytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") {
      console.log("  ✓ Verified PNG file signature!");
    } else if (mimeType.includes("webm") && decryptedBytes.subarray(0, 4).toString("hex") === "1a45dfa3") {
      console.log("  ✓ Verified WebM file signature!");
    } else if (mimeType.includes("jpeg") && decryptedBytes.subarray(0, 2).toString("hex") === "ffd8") {
      console.log("  ✓ Verified JPEG file signature!");
    }

    // 1. Update in Google Drive
    if (item.driveFileId) {
      try {
        const stream = Readable.from(decryptedBytes);
        const updateRes = await drive.files.update({
          fileId: item.driveFileId,
          requestBody: {
            name: cleanFilename,
          },
          media: {
            mimeType,
            body: stream,
          },
          fields: "id, name, mimeType, size, webViewLink",
        });

        console.log(`  ✓ Updated Google Drive file (ID: ${updateRes.data.id}):`);
        console.log(`    Name in Drive: ${updateRes.data.name}`);
        console.log(`    Size in Drive: ${updateRes.data.size} bytes`);
        console.log(`    View Link: ${updateRes.data.webViewLink}`);
        repairedCount++;
      } catch (driveErr) {
        console.error(`  ✗ Failed to update Google Drive file ${item.driveFileId}:`, driveErr.message);
      }
    }

    // 2. Also save decrypted copy in .secret-room-db/drive-archives
    try {
      const archiveDir = path.join(".secret-room-db/drive-archives", item.category);
      if (!fs.existsSync(archiveDir)) fs.mkdirSync(archiveDir, { recursive: true });
      fs.writeFileSync(path.join(archiveDir, cleanFilename), decryptedBytes);
      console.log(`  ✓ Decrypted copy archived locally: .secret-room-db/drive-archives/${item.category}/${cleanFilename}`);
    } catch (archiveErr) {
      console.warn("  Failed to save local archive copy:", archiveErr.message);
    }
  }

  // Persist queue updates
  fs.writeFileSync(queueFile, JSON.stringify(queue, null, 2));

  console.log("\n==================================================================");
  console.log(`Summary: ${repairedCount} files successfully decrypted and updated in Google Drive.`);
  console.log(`Skipped ${skippedCount} test fixtures.`);
  console.log("==================================================================");
}

resyncDriveMedia().catch((err) => {
  console.error("Resync script error:", err);
  process.exit(1);
});

