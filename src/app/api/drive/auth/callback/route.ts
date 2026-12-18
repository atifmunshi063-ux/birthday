import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";
import fs from "fs";
import path from "path";
import { saveStoredTokens } from "@/lib/drive/googleDriveService";
import { retryAllFailedItems } from "@/lib/drive/archiveQueue";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const error = req.nextUrl.searchParams.get("error");

  if (error) {
    return new NextResponse(
      `<html><body style="background:#130B20;color:#FF65A6;font-family:sans-serif;padding:40px;text-align:center;">
        <h2>Google Drive Authorization Cancelled</h2>
        <p>${error}</p>
        <a href="/" style="color:#39DDE0;">Return to Secret Room</a>
      </body></html>`,
      { headers: { "Content-Type": "text/html" } }
    );
  }

  if (!code) {
    return new NextResponse(
      `<html><body style="background:#130B20;color:#FF65A6;font-family:sans-serif;padding:40px;text-align:center;">
        <h2>Missing Authorization Code</h2>
        <a href="/" style="color:#39DDE0;">Return to Secret Room</a>
      </body></html>`,
      { headers: { "Content-Type": "text/html" } }
    );
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const host = req.headers.get("host") || "localhost:3000";
  const proto = req.headers.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  const redirectUri = `${proto}://${host}/api/drive/auth/callback`;

  try {
    const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, redirectUri);
    const { tokens } = await oauth2Client.getToken(code);

    saveStoredTokens(tokens);
    retryAllFailedItems();

    if (tokens.refresh_token) {
      try {
        const envPath = path.join(process.cwd(), ".env.local");
        if (fs.existsSync(envPath)) {
          let envContent = fs.readFileSync(envPath, "utf-8");
          if (envContent.includes("GOOGLE_REFRESH_TOKEN=")) {
            envContent = envContent.replace(
              /GOOGLE_REFRESH_TOKEN=.*/,
              `GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`
            );
          } else {
            envContent += `\nGOOGLE_REFRESH_TOKEN=${tokens.refresh_token}\n`;
          }
          fs.writeFileSync(envPath, envContent, "utf-8");
        }
      } catch (e) {
        console.warn("Could not write refresh token to .env.local:", e);
      }
    }

    return new NextResponse(
      `<!DOCTYPE html>
      <html>
      <head>
        <title>Google Drive Linked</title>
        <meta http-equiv="refresh" content="3;url=/" />
      </head>
      <body style="background:#130B20;color:#F4EDE1;font-family:system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;">
        <div style="background:linear-gradient(135deg,rgba(57,221,224,0.1),rgba(135,91,255,0.15));border:1px solid rgba(57,221,224,0.3);border-radius:24px;padding:40px;max-width:480px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,0.8);">
          <div style="font-size:48px;margin-bottom:12px;">❤️ 📁</div>
          <h2 style="color:#39DDE0;margin-top:0;font-size:24px;letter-spacing:1px;">Google Drive Connected!</h2>
          <p style="color:#D5A1A9;line-height:1.6;font-size:14px;">Your private cloud archive is now active. All couple memories, chat logs, voice notes, and game duels will sync automatically.</p>
          <div style="margin-top:24px;">
            <a href="/" style="background:#39DDE0;color:#130B20;padding:10px 24px;border-radius:999px;text-decoration:none;font-weight:bold;font-size:13px;display:inline-block;">Return to Secret Room</a>
          </div>
          <p style="color:rgba(255,255,255,0.4);font-size:11px;margin-top:16px;">Redirecting automatically in 3 seconds...</p>
        </div>
      </body>
      </html>`,
      { headers: { "Content-Type": "text/html" } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Token exchange failed";
    console.error("Failed to exchange OAuth code for tokens:", err);
    return new NextResponse(
      `<html><body style="background:#130B20;color:#FF65A6;font-family:sans-serif;padding:40px;text-align:center;">
        <h2>Failed to Link Google Drive</h2>
        <p>${message}</p>
        <a href="/" style="color:#39DDE0;">Return to Secret Room</a>
      </body></html>`,
      { headers: { "Content-Type": "text/html" } }
    );
  }
}
