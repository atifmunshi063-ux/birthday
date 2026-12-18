import fs from "fs";
import path from "path";
import { google } from "googleapis";
import { Readable } from "stream";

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

async function runSync() {
  console.log("Starting Google Drive Cloud Sync...");

  const tokens = JSON.parse(fs.readFileSync(".secret-room-db/drive-tokens.json", "utf-8"));
  const env = fs.readFileSync(".env.local", "utf-8");
  const clientId = env.match(/GOOGLE_CLIENT_ID=(.*)/)[1].trim();
  const clientSecret = env.match(/GOOGLE_CLIENT_SECRET=(.*)/)[1].trim();
  const parentFolderId = env.match(/GOOGLE_DRIVE_PARENT_FOLDER_ID=(.*)/)[1].trim();

  const oauth2 = new google.auth.OAuth2(clientId, clientSecret);
  oauth2.setCredentials(tokens);
  const drive = google.drive({ version: "v3", auth: oauth2 });

  // 1. Ensure Root and Child Folders
  const folderCacheFile = ".secret-room-db/drive-folders.json";
  let folderMap = {};
  if (fs.existsSync(folderCacheFile)) {
    try {
      folderMap = JSON.parse(fs.readFileSync(folderCacheFile, "utf-8"));
    } catch {}
  }

  async function getOrCreateFolder(name, parent) {
    const q = `'${parent}' in parents and name = '${name}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
    const res = await drive.files.list({ q, fields: "files(id, name)" });
    if (res.data.files && res.data.files.length > 0) {
      return res.data.files[0].id;
    }
    const create = await drive.files.create({
      requestBody: {
        name,
        mimeType: "application/vnd.google-apps.folder",
        parents: [parent],
      },
      fields: "id",
    });
    return create.data.id;
  }

  console.log("Setting up folder structure in Google Drive...");
  const rootId = await getOrCreateFolder("Secret-Room-Data", parentFolderId);
  folderMap.rootId = rootId;
  folderMap.chatId = await getOrCreateFolder("Chat", rootId);
  folderMap.mediaId = await getOrCreateFolder("Media", rootId);
  folderMap.photosId = await getOrCreateFolder("Photos", folderMap.mediaId);
  folderMap.videosId = await getOrCreateFolder("Videos", folderMap.mediaId);
  folderMap.voiceId = await getOrCreateFolder("Voice", rootId);
  folderMap.gamesId = await getOrCreateFolder("Games", rootId);
  folderMap.truthDareId = await getOrCreateFolder("Truth-And-Dare", rootId);
  folderMap.pointsId = await getOrCreateFolder("Points", rootId);
  folderMap.sessionReportsId = await getOrCreateFolder("Session-Reports", rootId);

  fs.writeFileSync(folderCacheFile, JSON.stringify(folderMap, null, 2));
  console.log("✓ Google Drive Folder hierarchy ready. Root ID:", rootId);

  // 2. Upload pending queue items
  const queueFile = ".secret-room-db/drive-queue.json";
  const queue = JSON.parse(fs.readFileSync(queueFile, "utf-8"));

  let uploaded = 0;
  let skipped = 0;

  for (let i = 0; i < queue.length; i++) {
    const item = queue[i];
    if (item.status === "Saved" && item.driveFileId) {
      skipped++;
      continue;
    }

    let targetFolderId = folderMap.rootId;
    switch (item.category) {
      case "Chat": targetFolderId = folderMap.chatId; break;
      case "Media": targetFolderId = item.subFolder === "Videos" ? folderMap.videosId : folderMap.photosId; break;
      case "Voice": targetFolderId = folderMap.voiceId; break;
      case "Games": targetFolderId = folderMap.gamesId; break;
      case "Truth-And-Dare": targetFolderId = folderMap.truthDareId; break;
      case "Points": targetFolderId = folderMap.pointsId; break;
      case "Session-Reports": targetFolderId = folderMap.sessionReportsId; break;
    }

    try {
      let fileId = "";
      if (item.filePath && fs.existsSync(item.filePath)) {
        let stream;
        let uploadName = item.filename;
        if (item.payload?.isEncrypted && item.payload?.encryptionIv) {
          try {
            const encBuf = fs.readFileSync(item.filePath);
            const decBuf = await decryptMedia(encBuf, item.payload.encryptionIv);
            uploadName = item.filename.replace(/-enc-/, "-").replace(/^enc-/, "");
            stream = Readable.from(decBuf);
          } catch (decErr) {
            console.warn(`Could not decrypt ${item.filename}, uploading original:`, decErr.message);
            stream = fs.createReadStream(item.filePath);
          }
        } else {
          stream = fs.createReadStream(item.filePath);
        }

        const res = await drive.files.create({
          requestBody: { name: uploadName, parents: [targetFolderId] },
          media: { mimeType: item.mimeType || "application/octet-stream", body: stream },
          fields: "id",
        });
        fileId = res.data.id;
      } else if (item.payload) {
        const stream = Readable.from(JSON.stringify(item.payload, null, 2));
        const res = await drive.files.create({
          requestBody: { name: item.filename, parents: [targetFolderId] },
          media: { mimeType: item.mimeType || "application/json", body: stream },
          fields: "id",
        });
        fileId = res.data.id;
      }

      item.status = "Saved";
      item.driveFileId = fileId;
      delete item.error;
      uploaded++;

      if (uploaded % 10 === 0 || uploaded === queue.length) {
        console.log(`[Progress] Uploaded ${uploaded} items to Google Drive...`);
        fs.writeFileSync(queueFile, JSON.stringify(queue, null, 2));
      }
    } catch (err) {
      console.error(`Failed to upload ${item.filename}:`, err.message);
      item.error = err.message;
    }
  }

  fs.writeFileSync(queueFile, JSON.stringify(queue, null, 2));
  console.log(`\n=========================================`);
  console.log(`🎉 GOOGLE DRIVE SYNC COMPLETE!`);
  console.log(`Uploaded: ${uploaded} files | Already Saved: ${skipped}`);
  console.log(`=========================================`);
}

runSync().catch((err) => {
  console.error("Sync script error:", err);
  process.exit(1);
});

