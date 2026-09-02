import { promises as fs } from "fs";
import path from "path";

export interface OAuthUserRecord {
  email: string;
  name: string;
  image: string;
  firstLoginAt: string;
  lastLoginAt: string;
  loginCount: number;
}

interface OAuthStore {
  users: OAuthUserRecord[];
}

const STORE_PATH = path.join(process.cwd(), "data", "oauth-users.json");

async function readStore(): Promise<OAuthStore> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    return { users: Array.isArray(parsed.users) ? parsed.users : [] };
  } catch {
    return { users: [] };
  }
}

async function writeStore(store: OAuthStore) {
  await fs.mkdir(path.dirname(STORE_PATH), { recursive: true });
  await fs.writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf-8");
}

export async function upsertOAuthUser(input: {
  email: string;
  name: string;
  image: string;
}): Promise<OAuthUserRecord> {
  const store = await readStore();
  const email = input.email.trim().toLowerCase();
  const now = new Date().toISOString();
  const existing = store.users.find((u) => u.email === email);

  if (existing) {
    existing.name = input.name || existing.name;
    existing.image = input.image || existing.image;
    existing.lastLoginAt = now;
    existing.loginCount += 1;
    await writeStore(store);
    return existing;
  }

  const created: OAuthUserRecord = {
    email,
    name: input.name,
    image: input.image,
    firstLoginAt: now,
    lastLoginAt: now,
    loginCount: 1,
  };
  store.users.unshift(created);
  await writeStore(store);
  return created;
}

export async function listOAuthUsers(): Promise<OAuthUserRecord[]> {
  const store = await readStore();
  return [...store.users].sort(
    (a, b) => new Date(b.lastLoginAt).getTime() - new Date(a.lastLoginAt).getTime()
  );
}
