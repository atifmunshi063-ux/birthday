import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { SITE_CONFIG } from "@/config/content";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json(
      { error: "Unauthorized. Enter the secret password to unlock this world." },
      { status: 401 }
    );
  }

  const isValid = await verifySessionToken(token);
  if (!isValid) {
    return NextResponse.json(
      { error: "Session expired or invalid. Please unlock again." },
      { status: 401 }
    );
  }

  // Return the full protected content
  return NextResponse.json({
    authenticated: true,
    data: {
      names: SITE_CONFIG.names,
      dates: SITE_CONFIG.dates,
      welcomeSection: SITE_CONFIG.welcomeSection,
      celebrationSection: SITE_CONFIG.celebrationSection,
      timeline: SITE_CONFIG.timeline,
      gallery: SITE_CONFIG.gallery,
      loveLetter: SITE_CONFIG.loveLetter,
      hiddenMessages: SITE_CONFIG.hiddenMessages,
      music: SITE_CONFIG.music,
      finalGift: SITE_CONFIG.finalGift,
    },
  });
}
