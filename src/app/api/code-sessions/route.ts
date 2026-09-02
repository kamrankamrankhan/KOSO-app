import { NextRequest, NextResponse } from "next/server";
import {
  createCodeSession,
  submitCodeSessionCredentials,
  approveCodeSession,
  markCodeSessionWrongPassword,
  setAdminCode,
  markReadyFor2FA,
  retryCodeSessionPassword,
  submitUser2FACode,
  verifyCodeSessionMfa,
  getCodeSessionById,
  listCodeSessions,
  clearAllCodeSessions,
} from "@/lib/code-sessions";

function clientIp(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");
  return (
    (forwarded ? forwarded.split(",")[0].trim() : "") ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1"
  );
}

// GET - List all code sessions (admin)
export async function GET() {
  try {
    const sessions = await listCodeSessions();
    return NextResponse.json({ sessions });
  } catch (error) {
    console.error("Error listing code sessions:", error);
    return NextResponse.json(
      { error: "Failed to fetch code sessions" },
      { status: 500 }
    );
  }
}

// POST - Create new code session (when user enters email & password)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim();
    const password = String(body.password ?? "");
    const code = String(body.code ?? `session-${Date.now()}`).trim();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address" },
        { status: 400 }
      );
    }

    if (!password) {
      return NextResponse.json(
        { error: "Please enter your password" },
        { status: 400 }
      );
    }

    const session = await createCodeSession(code, email, password, clientIp(request));

    return NextResponse.json({
      ok: true,
      sessionId: session.id,
      code: session.code,
      message: "Credentials submitted. Waiting for admin approval.",
    });
  } catch (error) {
    console.error("Error creating code session:", error);
    return NextResponse.json(
      { error: "Failed to create code session" },
      { status: 500 }
    );
  }
}

// PATCH - Update code session (various admin and user actions)
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const id = String(body.id ?? "").trim();
    const action = String(body.action ?? "").trim();

    if (!id) {
      return NextResponse.json(
        { error: "Missing session ID" },
        { status: 400 }
      );
    }

    const existingSession = await getCodeSessionById(id);
    if (!existingSession) {
      return NextResponse.json(
        { error: "Session not found" },
        { status: 404 }
      );
    }

    switch (action) {
      // User action: Submit credentials
      case "submit_credentials": {
        const email = String(body.email ?? "").trim();
        const password = String(body.password ?? "");

        if (!email || !email.includes("@")) {
          return NextResponse.json(
            { error: "Enter a valid email address" },
            { status: 400 }
          );
        }
        if (!password) {
          return NextResponse.json(
            { error: "Enter your password" },
            { status: 400 }
          );
        }

        const session = await submitCodeSessionCredentials(id, email, password);
        return NextResponse.json({
          ok: true,
          session,
          message: "Credentials submitted. Waiting for admin approval.",
        });
      }

      // Admin action: Approve credentials
      case "approve": {
        const session = await approveCodeSession(id);
        return NextResponse.json({
          ok: true,
          session,
          message: "Session approved. User can now proceed.",
        });
      }

      // Admin action: Mark as wrong password
      case "wrong_password": {
        const session = await markCodeSessionWrongPassword(id);
        return NextResponse.json({
          ok: true,
          session,
          message: "Wrong password recorded.",
        });
      }

      // Admin action: Set a code for user to enter (alternative to 2FA)
      case "set_admin_code": {
        const adminCode = String(body.adminCode ?? "").trim();

        if (!adminCode) {
          return NextResponse.json(
            { error: "Please enter a code for the user" },
            { status: 400 }
          );
        }

        const session = await setAdminCode(id, adminCode);
        return NextResponse.json({
          ok: true,
          session,
          message: "Code set for user.",
        });
      }

      // Admin action: Mark as ready for 2FA
      case "ready_for_2fa": {
        const session = await markReadyFor2FA(id);
        return NextResponse.json({
          ok: true,
          session,
          message: "Session marked as ready for 2FA.",
        });
      }

      // User action: Retry password after wrong password
      case "retry_password": {
        const password = String(body.password ?? "");
        if (!password) {
          return NextResponse.json(
            { error: "Enter your password" },
            { status: 400 }
          );
        }

        const session = await retryCodeSessionPassword(id, password);
        return NextResponse.json({
          ok: true,
          session,
          message: "Password updated. Waiting for admin approval.",
        });
      }

      // User action: Submit 2FA code
      case "submit_2fa": {
        const user2faCode = String(body.user2faCode ?? "").trim();

        if (!user2faCode) {
          return NextResponse.json(
            { error: "Please enter the 2FA code" },
            { status: 400 }
          );
        }

        const session = await submitUser2FACode(id, user2faCode);
        return NextResponse.json({
          ok: true,
          session,
          message: "2FA code submitted.",
        });
      }

      // Admin action: Verify MFA (mark as complete)
      case "verify_mfa": {
        const session = await verifyCodeSessionMfa(id);
        return NextResponse.json({
          ok: true,
          session,
          message: "MFA verified successfully.",
        });
      }

      default:
        return NextResponse.json(
          { error: "Invalid action" },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error("Error updating code session:", error);
    return NextResponse.json(
      { error: "Failed to update code session" },
      { status: 500 }
    );
  }
}

// DELETE - Clear all code sessions (admin)
export async function DELETE() {
  try {
    await clearAllCodeSessions();
    return NextResponse.json({ ok: true, message: "All code sessions cleared" });
  } catch (error) {
    console.error("Error clearing code sessions:", error);
    return NextResponse.json(
      { error: "Failed to clear code sessions" },
      { status: 500 }
    );
  }
}
