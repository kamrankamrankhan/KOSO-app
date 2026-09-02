import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// DELETE an OTP code
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existingCode = await db.otpCode.findUnique({
      where: { id },
    });

    if (!existingCode) {
      return NextResponse.json(
        { error: "OTP code not found" },
        { status: 404 }
      );
    }

    await db.otpCode.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Deleted successfully" });
  } catch (error) {
    console.error("Error deleting OTP code:", error);
    return NextResponse.json(
      { error: "Failed to delete OTP code" },
      { status: 500 }
    );
  }
}
