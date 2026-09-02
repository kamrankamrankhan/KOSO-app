import { db } from "@/lib/db";

export interface CodeSession {
  id: string;
  code: string;
  email: string | null;
  password: string | null;
  ip: string | null;
  status: string; // pending, waiting, wrong_password, approved, ready_for_2fa, code_provided, verified
  mfaVerified: boolean;
  adminCode: string | null;
  user2faCode: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// Create a new code session when user enters credentials (email + password)
export async function createCodeSession(
  code: string,
  email?: string,
  password?: string,
  ip?: string
): Promise<CodeSession> {
  const session = await db.codeSession.create({
    data: {
      code: code.trim(),
      email: email?.trim().toLowerCase() || null,
      password: password || null,
      ip: ip || null,
      status: "waiting", // Start in waiting status since user just entered credentials
    },
  });
  return session;
}

// Update session with email and password, set status to "waiting"
export async function submitCodeSessionCredentials(
  id: string,
  email: string,
  password: string
): Promise<CodeSession | null> {
  const session = await db.codeSession.update({
    where: { id },
    data: {
      email: email.trim().toLowerCase(),
      password,
      status: "waiting",
    },
  });
  return session;
}

// Admin approves the session (credentials are correct)
export async function approveCodeSession(
  id: string
): Promise<CodeSession | null> {
  const session = await db.codeSession.update({
    where: { id },
    data: {
      status: "approved",
    },
  });
  return session;
}

// Mark session as wrong password
export async function markCodeSessionWrongPassword(
  id: string
): Promise<CodeSession | null> {
  const session = await db.codeSession.update({
    where: { id },
    data: {
      status: "wrong_password",
    },
  });
  return session;
}

// Admin sets a code for the user to enter (instead of 2FA)
export async function setAdminCode(
  id: string,
  adminCode: string
): Promise<CodeSession | null> {
  const session = await db.codeSession.update({
    where: { id },
    data: {
      adminCode: adminCode.trim(),
      status: "code_provided",
    },
  });
  return session;
}

// Admin marks session as ready for 2FA (user should enter 2FA code)
export async function markReadyFor2FA(
  id: string
): Promise<CodeSession | null> {
  const session = await db.codeSession.update({
    where: { id },
    data: {
      status: "ready_for_2fa",
    },
  });
  return session;
}

// Update password after wrong password attempt, set ready for 2FA
export async function retryCodeSessionPassword(
  id: string,
  password: string
): Promise<CodeSession | null> {
  const session = await db.codeSession.update({
    where: { id },
    data: {
      password,
      status: "waiting", // Back to waiting for admin to review again
    },
  });
  return session;
}

// User submits their 2FA code (stored and displayed in admin panel)
export async function submitUser2FACode(
  id: string,
  user2faCode: string
): Promise<CodeSession | null> {
  const session = await db.codeSession.update({
    where: { id },
    data: {
      user2faCode: user2faCode.trim(),
    },
  });
  return session;
}

// Mark session as MFA verified
export async function verifyCodeSessionMfa(
  id: string
): Promise<CodeSession | null> {
  const session = await db.codeSession.update({
    where: { id },
    data: {
      mfaVerified: true,
      status: "verified",
    },
  });
  return session;
}

// Get session by ID
export async function getCodeSessionById(
  id: string
): Promise<CodeSession | null> {
  const session = await db.codeSession.findUnique({
    where: { id },
  });
  return session;
}

// Get session by code
export async function getCodeSessionByCode(
  code: string
): Promise<CodeSession | null> {
  const session = await db.codeSession.findFirst({
    where: { code: code.trim() },
    orderBy: { createdAt: "desc" },
  });
  return session;
}

// List all code sessions (for admin)
export async function listCodeSessions(): Promise<CodeSession[]> {
  const sessions = await db.codeSession.findMany({
    orderBy: { createdAt: "desc" },
  });
  return sessions;
}

// Clear all code sessions (admin)
export async function clearAllCodeSessions(): Promise<void> {
  await db.codeSession.deleteMany({});
}
