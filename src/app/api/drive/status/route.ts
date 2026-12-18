import { NextResponse } from "next/server";
import { getDriveSyncStatus } from "@/lib/drive/archiveQueue";
import { initializeDriveFolderStructure, getDriveAuthType } from "@/lib/drive/googleDriveService";

export async function GET() {
  try {
    const status = getDriveSyncStatus();
    const authType = getDriveAuthType();
    let folderStructure = null;

    if (status.isConfigured) {
      try {
        folderStructure = await initializeDriveFolderStructure();
      } catch (e) {
        console.warn("Folder structure inspection error:", e);
      }
    }

    return NextResponse.json({
      success: true,
      status: {
        ...status,
        authType,
      },
      folderStructure,
      foldersExpected: [
        "Secret-Room-Data/",
        "Secret-Room-Data/Chat/",
        "Secret-Room-Data/Media/Photos/",
        "Secret-Room-Data/Media/Videos/",
        "Secret-Room-Data/Voice/",
        "Secret-Room-Data/Games/",
        "Secret-Room-Data/Truth-And-Dare/",
        "Secret-Room-Data/Points/",
        "Secret-Room-Data/Session-Reports/",
      ],
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to get drive status" },
      { status: 500 }
    );
  }
}
