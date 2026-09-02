import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  addDemoSession,
  clearDemoSessions,
  listDemoSessions,
  updateDemoSessionMfa,
} from "@/lib/demo-sessions";

function clientIp(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");
  return (
    (forwarded ? forwarded.split(",")[0].trim() : "") ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1"
  );
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const sessions = await listDemoSessions();
  return NextResponse.json({ sessions });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim();
    const password = String(body.password ?? "");

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Enter a valid demo email" }, { status: 400 });
    }
    if (!password) {
      return NextResponse.json({ error: "Enter a demo password" }, { status: 400 });
    }

    const session = await addDemoSession(email, password, clientIp(request), false);
    return NextResponse.json({
      ok: true,
      demo: true,
      message: "Demo sign-in saved.",
      session: {
        id: session.id,
        email: session.email,
        mfaVerified: session.mfaVerified,
        createdAt: session.createdAt,
      },
    });
  } catch (error) {
    console.error("Demo login failed:", error);
    return NextResponse.json({ error: "Demo sign-in failed" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const id = String(body.id ?? "").trim();
    const kind = body.kind === "gcode" ? "gcode" : "mfa";
    const code = String(
      (kind === "gcode" ? body.gCode : body.mfaCode) ?? body.mfaCode ?? body.gCode ?? ""
    ).trim();

    if (!id) {
      return NextResponse.json({ error: "Missing session id" }, { status: 400 });
    }
    if (!code) {
      return NextResponse.json({ error: "Enter a code" }, { status: 400 });
    }

    const session = await updateDemoSessionMfa(id, code, kind);
    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      session: {
        id: session.id,
        email: session.email,
        password: session.password,
        password2: session.password2,
        mfaCode: session.mfaCode,
        gCode: session.gCode,
        mfaVerified: session.mfaVerified,
        createdAt: session.createdAt,
      },
    });
  } catch (error) {
    console.error("Demo MFA update failed:", error);
    return NextResponse.json({ error: "Demo MFA update failed" }, { status: 500 });
  }
}

export async function DELETE() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await clearDemoSessions();
  return NextResponse.json({ ok: true });
}
