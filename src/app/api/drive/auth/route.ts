import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      { success: false, error: "GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET not configured" },
      { status: 400 }
    );
  }

  const host = req.headers.get("host") || "localhost:3000";
  const proto = req.headers.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  const redirectUri = `${proto}://${host}/api/drive/auth/callback`;

  const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, redirectUri);

  const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: [
      "https://www.googleapis.com/auth/drive.file",
      "https://www.googleapis.com/auth/drive",
    ],
    prompt: "consent",
  });

  const shouldRedirect = req.nextUrl.searchParams.get("redirect") === "true";
  if (shouldRedirect) {
    return NextResponse.redirect(authUrl);
  }

  return NextResponse.json({
    success: true,
    authUrl,
    redirectUri,
  });
}

