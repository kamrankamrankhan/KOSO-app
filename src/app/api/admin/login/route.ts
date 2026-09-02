import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  isSecureRequest,
  sessionCookieOptions,
  verifyPassword,
} from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const password = String(body.password ?? "");

    if (!verifyPassword(password)) {
      return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
    }

    const token = createSessionToken();
    const response = NextResponse.json({ ok: true });
    // `Secure` only when the visitor is really on HTTPS — otherwise browsers
    // on plain-HTTP deployments drop the cookie and every API call 401s.
    response.cookies.set(sessionCookieOptions(token, isSecureRequest(request)));
    return response;
  } catch {
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
