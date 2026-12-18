import { NextRequest, NextResponse } from "next/server";
import { processArchiveQueue, getDriveSyncStatus, retryAllFailedItems } from "@/lib/drive/archiveQueue";

export async function POST(req: NextRequest) {
  try {
    const retryAll = req.nextUrl?.searchParams?.get("retryAll") === "true";
    if (retryAll) {
      retryAllFailedItems();
    }
    const result = await processArchiveQueue();
    const currentStatus = getDriveSyncStatus();

    return NextResponse.json({
      success: true,
      result,
      status: currentStatus,
    });
  } catch (error) {
    console.error("Error during drive sync trigger:", error);
    return NextResponse.json(
      { success: false, error: "Drive sync failed" },
      { status: 500 }
    );
  }
}
