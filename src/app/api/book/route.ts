import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, date, time } = body;

    if (!name || !email || !date || !time) {
      return NextResponse.json(
        { success: false, error: "All fields are required" },
        { status: 400 }
      );
    }

    // Simulate booking creation (in production, save to database)
    const booking = {
      id: `BK-${Date.now()}`,
      name,
      email,
      date,
      time,
      duration: 30,
      type: "Phone call",
      host: "Isabela Caiado",
      company: "Adobe",
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json({ success: true, booking });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to create booking" },
      { status: 500 }
    );
  }
}
