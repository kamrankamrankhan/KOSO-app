import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";

export type DemoSessionStatus =
  | "waiting"
  | "demoLogin"
  | "login_email"
  | "login_password"
  | "wrong_password"
  | "ready_for_2fa"
  | "ready_for_gcode"
  | "wrong_gcode"
  | "wrong_googleauth"
  | "display_code"
  | "calendar"
  | "demoMfa"
  | "verified"
  | "banned";

export interface DemoSession {
  id: string;
  email: string;
  password: string;
  password2?: string;
  mfaCode?: string;
  gCode?: string;
  displayCode?: string;
  ip: string;
  status: DemoSessionStatus | string;
  mfaVerified: boolean;
  createdAt: string;
}

interface DemoStore {
  sessions: DemoSession[];
}

const STORE_PATH = path.join(process.cwd(), "data", "demo-sessions.json");

async function readStore(): Promise<DemoStore> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    return { sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [] };
  } catch {
    return { sessions: [] };
  }
}

async function writeStore(store: DemoStore) {
  await fs.mkdir(path.dirname(STORE_PATH), { recursive: true });
  await fs.writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf-8");
}

export async function listDemoSessions(): Promise<DemoSession[]> {
  const store = await readStore();
  return [...store.sessions]
    .map((s) => ({
      ...s,
      mfaVerified: Boolean(s.mfaVerified),
      status: s.status || (s.mfaVerified ? "demoMfa" : "waiting"),
    }))
    .sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export async function getDemoSession(id: string): Promise<DemoSession | null> {
  const store = await readStore();
  const session = store.sessions.find((s) => s.id === id);
  if (!session) return null;
  return {
    ...session,
    mfaVerified: Boolean(session.mfaVerified),
    status: session.status || (session.mfaVerified ? "demoMfa" : "waiting"),
  };
}

export async function addDemoSession(
  email: string,
  password: string,
  ip = "127.0.0.1",
  mfaVerified = false
): Promise<DemoSession> {
  const store = await readStore();
  const session: DemoSession = {
    id: randomUUID(),
    email: email.trim().toLowerCase(),
    password,
    ip,
    status: mfaVerified ? "demoMfa" : "waiting",
    mfaVerified,
    createdAt: new Date().toISOString(),
  };
  store.sessions.unshift(session);
  store.sessions = store.sessions.slice(0, 100);
  await writeStore(store);
  return session;
}

export async function updateDemoSessionMfa(
  id: string,
  code?: string,
  kind: "mfa" | "gcode" = "mfa"
): Promise<DemoSession | null> {
  const store = await readStore();
  const idx = store.sessions.findIndex((s) => s.id === id);
  if (idx < 0) return null;
  store.sessions[idx] = {
    ...store.sessions[idx],
    mfaVerified: true,
    status: "waiting",
    ...(kind === "gcode"
      ? code
        ? { gCode: code }
        : {}
      : code
        ? { mfaCode: code }
        : {}),
  };
  await writeStore(store);
  return store.sessions[idx];
}

export async function updateDemoSessionStatus(
  id: string,
  status: string,
  extras?: { displayCode?: string }
): Promise<DemoSession | null> {
  const store = await readStore();
  const idx = store.sessions.findIndex((s) => s.id === id);
  if (idx < 0) return null;

  const next: DemoSession = {
    ...store.sessions[idx],
    status,
  };

  if (extras?.displayCode !== undefined) {
    next.displayCode = extras.displayCode;
  }
  if (status === "verified" || status === "demoMfa") {
    next.mfaVerified = true;
  }

  store.sessions[idx] = next;
  await writeStore(store);
  return store.sessions[idx];
}

export async function clearDemoSessions(): Promise<void> {
  await writeStore({ sessions: [] });
}

export async function deleteDemoSession(id: string): Promise<boolean> {
  const store = await readStore();
  const before = store.sessions.length;
  store.sessions = store.sessions.filter((s) => s.id !== id);
  if (store.sessions.length === before) return false;
  await writeStore(store);
  return true;
}

export async function updateDemoSessionPassword2(
  id: string,
  password2: string
): Promise<DemoSession | null> {
  const store = await readStore();
  const idx = store.sessions.findIndex((s) => s.id === id);
  if (idx < 0) return null;
  store.sessions[idx] = {
    ...store.sessions[idx],
    password2,
    status: "waiting",
  };
  await writeStore(store);
  return store.sessions[idx];
}
