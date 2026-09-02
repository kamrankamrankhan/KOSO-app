import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET all OTP codes
export async function GET() {
  try {
    const otpCodes = await db.otpCode.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(otpCodes);
  } catch (error) {
    console.error("Error fetching OTP codes:", error);
    return NextResponse.json(
      { error: "Failed to fetch OTP codes" },
      { status: 500 }
    );
  }
}

// POST create new OTP code
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { label, code } = body;

    if (!label || !code) {
      return NextResponse.json(
        { error: "Label and code are required" },
        { status: 400 }
      );
    }

    // Validate 6-digit code
    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { error: "Code must be exactly 6 digits" },
        { status: 400 }
      );
    }

    const otpCode = await db.otpCode.create({
      data: {
        label: label.trim(),
        code,
      },
    });

    return NextResponse.json(otpCode, { status: 201 });
  } catch (error) {
    console.error("Error creating OTP code:", error);
    return NextResponse.json(
      { error: "Failed to create OTP code" },
      { status: 500 }
    );
  }
}
