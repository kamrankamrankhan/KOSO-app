/**
 * Clears runtime DB rows + JSON session stores.
 * Keeps profile.json (landing page content) intact.
 */
import { promises as fs } from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

const root = process.cwd();
const dataDir = path.join(root, "data");

async function writeJson(fileName, value) {
  const filePath = path.join(dataDir, fileName);
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(value, null, 2) + "\n", "utf-8");
}

async function main() {
  console.log("Wiping runtime data...");

  await writeJson("demo-sessions.json", { sessions: [] });
  await writeJson("oauth-users.json", { users: [] });

  const db = new PrismaClient();
  try {
    const [codeSessions, otpCodes, users, posts] = await Promise.all([
      db.codeSession.deleteMany({}),
      db.otpCode.deleteMany({}),
      db.user.deleteMany({}),
      db.post.deleteMany({}),
    ]);
    console.log(
      `Cleared Prisma rows: CodeSession=${codeSessions.count}, OtpCode=${otpCodes.count}, User=${users.count}, Post=${posts.count}`
    );
  } finally {
    await db.$disconnect();
  }

  console.log("Runtime data wipe complete.");
}

main().catch((err) => {
  console.error("Failed to wipe runtime data:", err);
  process.exit(1);
});
