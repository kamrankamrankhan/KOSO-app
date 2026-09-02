import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  deleteDemoSession,
  getDemoSession,
  updateDemoSessionStatus,
} from "@/lib/demo-sessions";

const ACTION_TO_STATUS: Record<string, string> = {
  "Login - Email": "login_email",
  "Login - Password": "login_password",
  "Wrong Password": "wrong_password",
  Verification: "verified",
  "2FA-GCode": "ready_for_gcode",
  "Wrong-GCode": "wrong_gcode",
  "2FA-GoogleAuth": "ready_for_2fa",
  "Wrong-GoogleAuth": "wrong_googleauth",
  Calendar: "calendar",
  "Display-Code": "display_code",
};

/** Public poll endpoint for the live demo sign-in modal */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = await getDemoSession(id);
  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  return NextResponse.json({
    session: {
      id: session.id,
      email: session.email,
      status: session.status,
      displayCode: session.displayCode ?? null,
      mfaVerified: session.mfaVerified,
      mfaCode: session.mfaCode ?? null,
      createdAt: session.createdAt,
    },
  });
}

/** Admin: set session action/status from Demo Sessions ACTION buttons */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const action = String(body.action ?? "").trim();
    const statusInput = String(body.status ?? "").trim();
    const displayCode = body.displayCode != null ? String(body.displayCode) : undefined;

    const status = statusInput || ACTION_TO_STATUS[action];
    if (!status) {
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }

    const extras =
      status === "display_code"
        ? {
            displayCode: (displayCode ?? "").trim(),
          }
        : displayCode
          ? { displayCode }
          : undefined;

    if (status === "display_code" && !extras?.displayCode) {
      return NextResponse.json(
        { error: "Enter a display code" },
        { status: 400 }
      );
    }

    const session = await updateDemoSessionStatus(id, status, extras);
    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, session });
  } catch (error) {
    console.error("Demo session action failed:", error);
    return NextResponse.json({ error: "Action failed" }, { status: 500 });
  }
}

/** Admin: ban / remove a single demo session */
export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await deleteDemoSession(id);
  if (!deleted) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
