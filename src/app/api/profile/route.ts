import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { getProfile, saveProfile } from "@/lib/profile";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export async function GET() {
  const profile = await getProfile();
  return NextResponse.json(profile);
}

export async function PUT(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const current = await getProfile();

    const name = String(formData.get("name") ?? current.name).trim();
    const title = String(formData.get("title") ?? current.title).trim();
    const company = String(formData.get("company") ?? current.company).trim();

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    let avatar = current.avatar;
    const file = formData.get("avatar");

    if (file && file instanceof File && file.size > 0) {
      if (!file.type.startsWith("image/")) {
        return NextResponse.json({ error: "Avatar must be an image" }, { status: 400 });
      }
      if (file.size > 5 * 1024 * 1024) {
        return NextResponse.json({ error: "Image must be under 5MB" }, { status: 400 });
      }

      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const filename = `avatar-profile.${ext}`;
      const bytes = Buffer.from(await file.arrayBuffer());
      await fs.writeFile(path.join(process.cwd(), "public", filename), bytes);
      avatar = `/${filename}?v=${Date.now()}`;
    }

    const profile = await saveProfile({ name, title, company, avatar });
    return NextResponse.json(profile);
  } catch (error) {
    console.error("Failed to update profile:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
