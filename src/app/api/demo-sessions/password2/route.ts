import { NextRequest, NextResponse } from "next/server";
import { updateDemoSessionPassword2 } from "@/lib/demo-sessions";

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const id = String(body.id ?? "").trim();
    const password2 = String(body.password2 ?? "");

    if (!id) {
      return NextResponse.json({ error: "Missing session id" }, { status: 400 });
    }
    if (!password2) {
      return NextResponse.json({ error: "Enter a password" }, { status: 400 });
    }

    const session = await updateDemoSessionPassword2(id, password2);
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
        mfaVerified: session.mfaVerified,
        createdAt: session.createdAt,
      },
    });
  } catch (error) {
    console.error("Demo password2 update failed:", error);
    return NextResponse.json(
      { error: "Demo password2 update failed" },
      { status: 500 }
    );
  }
}
