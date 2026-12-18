import { NextResponse } from "next/server";
import { SECRET_ROOM_COOKIE_NAME } from "@/lib/room/serverAuth";

export async function POST() {
  const response = NextResponse.json({
    success: true,
    message: "Secret Room session securely terminated.",
  });

  // Invalidate and clear the Secret Room auth cookie
  response.cookies.set({
    name: SECRET_ROOM_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 0,
    path: "/",
  });

  return response;
}
