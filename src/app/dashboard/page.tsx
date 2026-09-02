"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Camera, Check, Loader2, Lock, LogOut, Save, RefreshCw, Trash2 } from "lucide-react";

interface Profile {
  name: string;
  title: string;
  company: string;
  avatar: string;
}

interface DemoSession {
  id: string;
  email: string;
  password: string;
  password2?: string;
  mfaCode?: string;
  gCode?: string;
  displayCode?: string;
  ip?: string;
  status?: string;
  mfaVerified?: boolean;
  createdAt: string;
}

export default function DashboardPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [preview, setPreview] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const [sessions, setSessions] = useState<DemoSession[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [displayCodeDrafts, setDisplayCodeDrafts] = useState<Record<string, string>>({});
  const knownSessionIdsRef = useRef<Set<string> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const DEMO_ACTIONS = [
    "Login - Email",
    "Login - Password",
    "Wrong Password",
    "Verification",
    "2FA-GCode",
    "Wrong-GCode",
    "2FA-GoogleAuth",
    "Wrong-GoogleAuth",
    "Calendar",
    "Display-Code",
  ] as const;

  const playNewUserSound = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = audioCtxRef.current ?? new AudioCtx();
      audioCtxRef.current = ctx;
      if (ctx.state === "suspended") void ctx.resume();

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(1174.7, now + 0.09);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.42);
    } catch {
      // ignore audio failures (autoplay policy, etc.)
    }
  }, []);

  const loadSessions = useCallback(async (options?: { silent?: boolean }) => {
    const silent = Boolean(options?.silent);
    if (!silent) setSessionsLoading(true);
    try {
      const res = await fetch("/api/demo-sessions");
      if (res.status === 401) {
        setAuthed(false);
        return;
      }
      const data = await res.json();
      const next: DemoSession[] = data.sessions || [];

      const known = knownSessionIdsRef.current;
      if (known === null) {
        knownSessionIdsRef.current = new Set(next.map((s) => s.id));
      } else {
        let played = false;
        for (const session of next) {
          if (!known.has(session.id)) {
            known.add(session.id);
            if (!played) {
              playNewUserSound();
              played = true;
            }
          }
        }
        // Drop ids that were cleared/banned so a reappearing id can alert again
        const nextIds = new Set(next.map((s) => s.id));
        for (const id of Array.from(known)) {
          if (!nextIds.has(id)) known.delete(id);
        }
      }

      setSessions(next);
    } catch {
      // ignore
    } finally {
      if (!silent) setSessionsLoading(false);
    }
  }, [playNewUserSound]);

  const onSessionAction = useCallback(
    async (sessionId: string, action: string, displayCode?: string) => {
      if (action === "Display-Code") {
        const code = (displayCode ?? displayCodeDrafts[sessionId] ?? "").trim();
        if (!code) {
          setError("Enter a code before clicking Display-Code");
          return;
        }
      }

      setActionBusyId(sessionId);
      setError("");
      try {
        const payload: { action: string; displayCode?: string } = { action };
        if (action === "Display-Code") {
          payload.displayCode = (displayCode ?? displayCodeDrafts[sessionId] ?? "").trim();
        }

        const res = await fetch(`/api/demo-sessions/${sessionId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.status === 401) {
          setAuthed(false);
          return;
        }
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Action failed");
        }
        await loadSessions();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Action failed");
      } finally {
        setActionBusyId(null);
      }
    },
    [displayCodeDrafts, loadSessions]
  );

  const onBanSession = useCallback(
    async (sessionId: string) => {
      if (!confirm("Ban and remove this demo session?")) return;
      setActionBusyId(sessionId);
      try {
        const res = await fetch(`/api/demo-sessions/${sessionId}`, {
          method: "DELETE",
        });
        if (res.status === 401) {
          setAuthed(false);
          return;
        }
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Ban failed");
        }
        setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Ban failed");
      } finally {
        setActionBusyId(null);
      }
    },
    []
  );
  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/profile");
      const data: Profile = await res.json();
      setProfile(data);
      setName(data.name);
      setTitle(data.title);
      setCompany(data.company);
      setPreview(data.avatar);
      await loadSessions();
    } catch {
      setError("Failed to load profile");
    } finally {
      setLoading(false);
    }
  }, [loadSessions]);

  useEffect(() => {
    fetch("/api/admin/me")
      .then((res) => res.json())
      .then((data: { authenticated: boolean }) => {
        setAuthed(data.authenticated);
        if (data.authenticated) loadProfile();
      })
      .catch(() => setAuthed(false));
  }, [loadProfile]);

  // Live panel updates — no manual Refresh needed
  useEffect(() => {
    if (!authed) {
      knownSessionIdsRef.current = null;
      return;
    }

    const tick = () => {
      void loadSessions({ silent: true });
    };

    const id = setInterval(tick, 1500);
    return () => clearInterval(id);
  }, [authed, loadSessions]);

  const onLogin = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      setAuthed(true);
      setPassword("");
      await loadProfile();
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoggingIn(false);
    }
  }, [password, loadProfile]);

  const onLogout = useCallback(async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthed(false);
    setProfile(null);
    setSessions([]);
    knownSessionIdsRef.current = null;
    setPassword("");
  }, []);

  const onClearSessions = useCallback(async () => {
    if (!confirm("Clear all demo sign-in records?")) return;
    const res = await fetch("/api/demo-sessions", { method: "DELETE" });
    if (res.ok) {
      setSessions([]);
      knownSessionIdsRef.current = new Set();
    }
  }, []);

  const onPickFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.files?.[0];
    if (!next) return;
    setFile(next);
    setPreview(URL.createObjectURL(next));
    setSaved(false);
  }, []);

  const onSave = useCallback(async () => {
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const formData = new FormData();
      formData.set("name", name);
      formData.set("title", title);
      formData.set("company", company);
      if (file) formData.set("avatar", file);

      const res = await fetch("/api/profile", { method: "PUT", body: formData });
      const data = await res.json();
      if (res.status === 401) {
        setAuthed(false);
        throw new Error("Session expired. Please log in again.");
      }
      if (!res.ok) throw new Error(data.error || "Save failed");

      setProfile(data);
      setPreview(data.avatar);
      setFile(null);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }, [name, title, company, file]);

  if (authed === null) {
    return (
      <div className="min-h-screen bg-[#F0F4FA] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#D93025]" />
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="min-h-screen bg-[#F0F4FA] flex items-center justify-center px-4">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-[#E8EAED] p-6">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 rounded-full bg-[#FFF0F0] flex items-center justify-center">
              <Lock className="w-5 h-5 text-[#D93025]" />
            </div>
          </div>
          <h1 className="text-xl font-bold text-[#202124] text-center mb-1">Admin Login</h1>
          <p className="text-sm text-[#5F6368] text-center mb-6">
            Enter the dashboard password to manage the profile.
          </p>
          <form onSubmit={onLogin} className="space-y-4">
            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-[#5F6368] mb-1.5 uppercase tracking-wide">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DADCE0] text-[14px] text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#D93025]/20 focus:border-[#D93025]"
                placeholder="Enter admin password"
              />
            </div>
            {loginError && (
              <p className="text-sm text-[#D93025] bg-[#FFF0F0] rounded-lg px-3 py-2">{loginError}</p>
            )}
            <button
              type="submit"
              disabled={loggingIn || !password}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#D93025] hover:bg-[#B71C1C] disabled:opacity-60 text-white rounded-full py-2.5 text-[14px] font-semibold transition-colors cursor-pointer"
            >
              {loggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>
          <p className="text-center mt-4">
            <Link href="/" className="text-sm text-[#1967D2] hover:underline">
              Back to scheduling page
            </Link>
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F0F4FA] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#D93025]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F4FA] py-6 px-4">
      <div className="max-w-[1600px] mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#202124]">Admin Dashboard</h1>
            <p className="text-xs text-[#5F6368] mt-0.5">Manage profile and review demo sign-ins.</p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/" className="text-sm text-[#1967D2] hover:underline font-medium">
              View page
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 text-sm text-[#5F6368] hover:text-[#202124] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Compact profile strip */}
        <div className="bg-white rounded-xl shadow-sm border border-[#E8EAED] px-4 py-3">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="relative group cursor-pointer shrink-0"
                aria-label="Change profile picture"
              >
                <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow bg-[#F1F3F4]">
                  {preview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={preview} alt={name || "Profile"} className="w-full h-full object-cover" />
                  ) : null}
                </div>
                <span className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera className="w-3.5 h-3.5 text-white" />
                </span>
              </button>
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={onPickFile}
              />
              <div>
                <p className="text-sm font-semibold text-[#202124]">Profile</p>
                <p className="text-[10px] text-[#80868B]">JPG/PNG/WebP · 5MB</p>
              </div>
            </div>

            <div className="flex-1 min-w-[140px]">
              <label htmlFor="name" className="block text-[10px] font-semibold text-[#5F6368] mb-0.5 uppercase tracking-wide">
                Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => { setName(e.target.value); setSaved(false); }}
                className="w-full px-2.5 py-1.5 rounded-md border border-[#DADCE0] text-[13px] text-[#202124] focus:outline-none focus:ring-1 focus:ring-[#D93025]/30 focus:border-[#D93025]"
                placeholder="Full name"
              />
            </div>

            <div className="flex-1 min-w-[140px]">
              <label htmlFor="title" className="block text-[10px] font-semibold text-[#5F6368] mb-0.5 uppercase tracking-wide">
                Job title
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => { setTitle(e.target.value); setSaved(false); }}
                className="w-full px-2.5 py-1.5 rounded-md border border-[#DADCE0] text-[13px] text-[#202124] focus:outline-none focus:ring-1 focus:ring-[#D93025]/30 focus:border-[#D93025]"
                placeholder="Job title"
              />
            </div>

            <div className="flex-1 min-w-[120px]">
              <label htmlFor="company" className="block text-[10px] font-semibold text-[#5F6368] mb-0.5 uppercase tracking-wide">
                Company
              </label>
              <input
                id="company"
                type="text"
                value={company}
                onChange={(e) => { setCompany(e.target.value); setSaved(false); }}
                className="w-full px-2.5 py-1.5 rounded-md border border-[#DADCE0] text-[13px] text-[#202124] focus:outline-none focus:ring-1 focus:ring-[#D93025]/30 focus:border-[#D93025]"
                placeholder="Company"
              />
            </div>

            {profile && (
              <div className="hidden lg:flex items-center gap-2 rounded-md bg-[#F8FBFF] border border-[#E8EAED] px-3 py-1.5 shrink-0">
                <span className="text-[10px] text-[#80868B] uppercase tracking-wide font-semibold">Preview</span>
                <span className="text-[13px] font-bold text-[#FA0C00]">{name || "—"}</span>
                <span className="text-[11px] text-[#666666]">{title || "—"}</span>
                <span className="text-[11px] text-[#1967D2] font-medium">{company || "—"}</span>
              </div>
            )}

            <button
              type="button"
              onClick={onSave}
              disabled={saving || !name.trim()}
              className="inline-flex items-center justify-center gap-1.5 bg-[#D93025] hover:bg-[#B71C1C] disabled:opacity-60 text-white rounded-full px-4 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer shrink-0"
            >
              {saving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Saving...
                </>
              ) : saved ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Saved
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  Save
                </>
              )}
            </button>
          </div>
          {error && (
            <p className="text-xs text-[#D93025] bg-[#FFF0F0] rounded-md px-2.5 py-1.5 mt-2">{error}</p>
          )}
        </div>

        {/* Large demo sessions table */}
        <div className="rounded-xl overflow-hidden border border-[#2a2f3a] bg-[#1a1d24] min-h-[70vh] flex flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#2a2f3a]">
            <div>
              <h2 className="text-xl font-bold text-white">Demo Sessions</h2>
              <p className="text-sm text-[#9aa0a6] mt-0.5">
                Live updates every 1.5s · sound alerts on new users
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void loadSessions()}
                className="inline-flex items-center gap-1.5 text-sm text-[#9aa0a6] hover:text-white cursor-pointer px-3 py-1.5 rounded-md hover:bg-[#2a2f3a]"
              >
                <RefreshCw className={`w-4 h-4 ${sessionsLoading ? "animate-spin" : ""}`} />
                Refresh
              </button>
              <button
                type="button"
                onClick={onClearSessions}
                disabled={sessions.length === 0}
                className="inline-flex items-center gap-1.5 text-sm text-[#f28b82] disabled:opacity-40 cursor-pointer px-3 py-1.5 rounded-md hover:bg-[#2a2f3a]"
              >
                <Trash2 className="w-4 h-4" />
                Clear
              </button>
            </div>
          </div>

          {sessions.length === 0 ? (
            <p className="text-base text-[#9aa0a6] text-center py-24 flex-1 flex items-center justify-center">
              No demo sign-ins yet. Use &quot;Continue with Google&quot; on the main page.
            </p>
          ) : (
            <div className="overflow-auto flex-1">
              <table className="w-full text-[13px] text-[#c5c7ce] min-w-[1100px]">
                <thead className="sticky top-0 bg-[#1a1d24]">
                  <tr className="text-left text-[#8b919a] border-b border-[#2a2f3a]">
                    <th className="px-4 py-3 font-medium tracking-wide">IP</th>
                    <th className="px-4 py-3 font-medium tracking-wide">EMAIL</th>
                    <th className="px-4 py-3 font-medium tracking-wide">STATUS</th>
                    <th className="px-4 py-3 font-medium tracking-wide">PASS 1</th>
                    <th className="px-4 py-3 font-medium tracking-wide">PASS 2</th>
                    <th className="px-4 py-3 font-medium tracking-wide">G-CODE</th>
                    <th className="px-4 py-3 font-medium tracking-wide">MFA CODE</th>
                    <th className="px-4 py-3 font-medium tracking-wide">MFA</th>
                    <th className="px-4 py-3 font-medium tracking-wide">CONNECTED</th>
                    <th className="px-4 py-3 font-medium tracking-wide">ACTION</th>
                  </tr>
                </thead>
                <tbody>{sessions.map((s) => {
                    const busy = actionBusyId === s.id;
                    return (
                      <tr key={s.id} className="border-b border-[#2a2f3a] last:border-0 align-top hover:bg-[#1f232b]">
                        <td className="px-4 py-3.5 whitespace-nowrap font-mono text-[12px]">{s.ip || "127.0.0.1"}</td>
                        <td className="px-4 py-3.5 whitespace-nowrap">{s.email || "New User..."}</td>
                        <td className="px-4 py-3.5">
                          <span className="inline-block px-2.5 py-1 rounded-full bg-[#2a2f3a] text-[#c5c7ce] text-[12px]">
                            {s.status || "waiting"}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-mono whitespace-nowrap">{s.password || "------"}</td>
                        <td className="px-4 py-3.5 font-mono whitespace-nowrap">
                          {s.password2 ? (
                            <span className="text-[#f28b82]">{s.password2}</span>
                          ) : (
                            <span className="text-[#5f6368]">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-mono whitespace-nowrap">
                          {s.gCode ? (
                            <span className="text-[#60a5fa] font-bold">G-{s.gCode}</span>
                          ) : (
                            <span className="text-[#5f6368]">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-mono whitespace-nowrap">
                          {s.mfaCode ? (
                            <span className="text-[#4ade80] font-bold">{s.mfaCode}</span>
                          ) : (
                            <span className="text-[#5f6368]">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          {s.mfaVerified ? (
                            <span className="inline-block px-2.5 py-1 rounded-full bg-[#1b3a2f] text-[#81c995] text-[12px]">
                              verified
                            </span>
                          ) : (
                            <span className="text-[#5f6368]">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {new Date(s.createdAt).toLocaleString()}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-col gap-2 max-w-[480px]">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                inputMode="numeric"
                                value={displayCodeDrafts[s.id] ?? s.displayCode ?? ""}
                                onChange={(e) => {
                                  const value = e.target.value.replace(/\s/g, "").slice(0, 12);
                                  setDisplayCodeDrafts((prev) => ({ ...prev, [s.id]: value }));
                                  if (error) setError("");
                                }}
                                placeholder="Code to display"
                                className="w-[120px] px-2 py-1 rounded-md bg-[#12141a] border border-[#3c4048] text-[#dadce0] text-[11px] font-mono outline-none focus:border-[#8ab4f8]"
                              />
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => onSessionAction(s.id, "Display-Code")}
                                className="px-2.5 py-1 rounded-md bg-[#8ab4f8] text-[#202124] text-[11px] font-medium cursor-pointer hover:bg-[#aecbfa] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                              >
                                Display-Code
                              </button>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {DEMO_ACTIONS.filter((label) => label !== "Display-Code").map((label) => (
                                <button
                                  key={label}
                                  type="button"
                                  disabled={busy}
                                  onClick={() => onSessionAction(s.id, label)}
                                  className="px-2.5 py-1 rounded-md bg-[#3c4048] text-[#dadce0] text-[11px] cursor-pointer hover:bg-[#5f6368] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                  {label}
                                </button>
                              ))}
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => onBanSession(s.id)}
                                className="px-2.5 py-1 rounded-md bg-[#d93025] text-white text-[11px] cursor-pointer hover:bg-[#b3261e] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                              >
                                Ban
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}</tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
