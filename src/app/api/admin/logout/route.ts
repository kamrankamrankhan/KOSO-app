import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookieOptions, isSecureRequest } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ ok: true });
  // Match the Secure flag used when the cookie was set so it is removed reliably.
  response.cookies.set(clearSessionCookieOptions(isSecureRequest(request)));
  return response;
}
