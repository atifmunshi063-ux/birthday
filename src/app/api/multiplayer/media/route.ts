import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { enqueueArchiveItem } from "@/lib/drive/archiveQueue";

const UPLOADS_DIR = process.env.VERCEL
  ? path.join("/tmp", "uploads")
  : path.join(process.cwd(), "public", "uploads");
try {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
} catch {
  // Ignore on read-only serverless filesystems
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const type = (formData.get("type") as string) || "image";
    const customMimeType = (formData.get("mimeType") as string) || null;
    const durationStr = formData.get("duration") as string | null;
    const duration = durationStr ? parseFloat(durationStr) : undefined;
    const sender = (formData.get("sender") as string) || "Anonymous";
    const roomCode = (formData.get("roomCode") as string) || "SUBHANA-FOREVER";
    const isEncrypted = formData.get("isEncrypted") === "true";
    const encryptionIv = (formData.get("encryptionIv") as string) || undefined;
    const isViewOnce = formData.get("isViewOnce") === "true";
    const clientContentHash = (formData.get("contentHash") as string) || undefined;
    const uploadId = (formData.get("uploadId") as string) || `upl-${Date.now()}`;
    const mediaId = (formData.get("mediaId") as string) || `med-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

    // SERVER-SIDE AUTHORIZATION: Strictly Tanvir or Subhana
    if (sender !== "Tanvir" && sender !== "Subhana") {
      return NextResponse.json(
        { success: false, error: "Unauthorized participant. Access restricted to Tanvir & Subhana only." },
        { status: 403 }
      );
    }

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file provided" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Compute cryptographic SHA-256 for server integrity & deduplication
    const crypto = await import("crypto");
    const contentHash = clientContentHash || crypto.createHash("sha256").update(buffer).digest("hex");

    // Sanitize extension and filename
    const origName = file.name || "upload";
    const ext = path.extname(origName) || (type === "voice" ? ".webm" : ".bin");
    const safeBaseName = path.basename(origName, ext).replace(/[^a-zA-Z0-9_-]/g, "_");
    const uniqueFilename = `${Date.now()}-${safeBaseName}${ext}`;
    const destinationPath = path.join(UPLOADS_DIR, uniqueFilename);

    fs.writeFileSync(destinationPath, buffer);

    const publicUrl = `/uploads/${uniqueFilename}`;

    // Enqueue to internal private Google Drive Archive (completely backgrounded)
    const isVideo = file.type.startsWith("video/") || ext === ".mp4" || ext === ".webm";
    const isVoice = type === "voice" || file.type.startsWith("audio/");
    const resolvedMimeType = customMimeType || file.type || (isVoice ? "audio/webm" : isVideo ? "video/mp4" : "image/jpeg");

    enqueueArchiveItem({
      category: isVoice ? "Voice" : "Media",
      subFolder: isVoice ? undefined : isVideo ? "Videos" : "Photos",
      filename: uniqueFilename,
      mimeType: resolvedMimeType,
      filePath: destinationPath,
      sha256Hash: contentHash,
      uploadId,
      payload: {
        mediaId,
        uploadId,
        contentHash,
        originalFilename: file.name,
        sender,
        roomCode,
        fileSize: buffer.length,
        duration: duration || null,
        isEncrypted,
        encryptionIv,
        isViewOnce,
        uploadedAt: new Date().toISOString(),
      },
    });

    return NextResponse.json({
      success: true,
      attachment: {
        url: publicUrl,
        mediaId,
        originalFilename: file.name,
        mimeType: resolvedMimeType,
        size: buffer.length,
        duration,
        driveStatus: "pending",
        isEncrypted,
        encryptionIv,
        contentHash,
        isViewOnce,
        viewOnceState: isViewOnce ? { openedBy: [] } : undefined,
        savePermission: {
          status: "none",
        },
      },
    });
  } catch (error) {
    console.error("Error uploading media:", error);
    return NextResponse.json(
      { success: false, error: "Failed to upload media file" },
      { status: 500 }
    );
  }
}
