"use client";

import { useState, useCallback, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  Clock,
  Key,
  Smartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";

function Verify2FAContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session");

  const [mfaCode, setMfaCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState("");
  
  // For fetching session info
  const [sessionInfo, setSessionInfo] = useState<{
    adminCode: string | null;
    status: string;
    email: string | null;
  } | null>(null);

  // Fetch session info on mount
  useEffect(() => {
    if (!sessionId) {
      setError("Invalid session. Please go back and enter your credentials again.");
      return;
    }

    // Fetch session details
    const fetchSessionInfo = async () => {
      try {
        const res = await fetch("/api/code-sessions");
        if (res.ok) {
          const data = await res.json();
          const session = data.sessions?.find((s: { id: string }) => s.id === sessionId);
          if (session) {
            setSessionInfo({
              adminCode: session.adminCode,
              status: session.status,
              email: session.email,
            });
          }
        }
      } catch (err) {
        console.error("Failed to fetch session info:", err);
      }
    };

    fetchSessionInfo();
  }, [sessionId]);

  const submitMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!mfaCode.trim()) {
      setError("Please enter the 6-digit code");
      return;
    }
    
    if (mfaCode.replace(/\D/g, "").length !== 6) {
      setError("Code must be 6 digits");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Submit the 2FA code to the server so it appears in admin panel
      const res = await fetch("/api/code-sessions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: sessionId,
          action: "submit_2fa",
          user2faCode: mfaCode.trim(),
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to submit 2FA code");
      }

      // Simulate verification delay
      await new Promise((resolve) => setTimeout(resolve, 1000));
      
      setVerified(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  // Success state
  if (verified) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md text-center"
        >
          <div className="bg-white rounded-2xl shadow-xl border border-green-100 overflow-hidden">
            <div className="px-8 py-12">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: "spring" }}
                className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center"
              >
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </motion.div>
              
              <h1 className="text-2xl font-bold text-gray-900 mb-3">
                Verification Complete!
              </h1>
              <p className="text-gray-600 mb-8">
                Your 2FA code has been submitted successfully.
                The administrator will verify it to complete your authentication.
              </p>

              {/* Show submitted code */}
              <div className="bg-green-50 rounded-xl p-4 mb-6">
                <p className="text-sm text-green-700 mb-1">Your submitted code:</p>
                <p className="text-3xl font-bold text-green-800 font-mono tracking-widest">
                  {mfaCode}
                </p>
              </div>

              <Button
                onClick={() => window.close()}
                variant="outline"
                className="w-full"
              >
                Close Window
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-8 text-center">
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 }}
              className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/20 flex items-center justify-center"
            >
              <ShieldCheck className="w-8 h-8 text-white" />
            </motion.div>
            <h1 className="text-2xl font-bold text-white mb-2">
              2-Step Verification
            </h1>
            <p className="text-indigo-100 text-sm">
              Enter your 6-digit verification code
            </p>
          </div>

          {/* Content */}
          <div className="px-6 py-8">
            {/* Admin Code Notice (if admin provided a code instead of requiring 2FA) */}
            {sessionInfo?.adminCode && (
              <div className="flex items-start gap-2 p-4 rounded-xl bg-amber-50 border border-amber-200 mb-6">
                <Key className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-amber-800">Administrator Code Available</p>
                  <p className="text-sm text-amber-700 mt-1">
                    The administrator has provided a code for you. Please go back to enter it, 
                    or continue with 2FA verification below.
                  </p>
                  <p className="text-xs text-amber-600 mt-2 font-mono">
                    Code: {sessionInfo.adminCode}
                  </p>
                </div>
              </div>
            )}

            {/* Waiting notice */}
            <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 border border-blue-100 mb-6">
              <Smartphone className="w-4 h-4 text-blue-600 shrink-0" />
              <p className="text-xs text-blue-700">
                Get a verification code from the Google Authenticator app.
                The code you enter will be shown to the administrator for verification.
              </p>
            </div>

            {error && !sessionId && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-100 mb-4">
                <span className="text-sm text-red-600">{error}</span>
              </div>
            )}

            {sessionId ? (
              <form onSubmit={submitMfa} className="space-y-6">
                <div>
                  <label
                    htmlFor="mfa-code"
                    className="block text-sm font-semibold text-gray-700 mb-2 text-center"
                  >
                    Enter 6-digit code
                  </label>
                  <input
                    id="mfa-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={mfaCode}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "").slice(0, 6);
                      setMfaCode(value);
                      if (error) setError("");
                    }}
                    autoFocus
                    maxLength={6}
                    placeholder="000000"
                    className="w-full h-14 px-4 rounded-xl border border-gray-200 text-2xl text-center font-mono tracking-[0.5em] focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                </div>

                {error && sessionId && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-100"
                  >
                    <span className="text-sm text-red-600">{error}</span>
                  </motion.div>
                )}

                <Button
                  type="submit"
                  disabled={loading || mfaCode.replace(/\D/g, "").length !== 6}
                  className="w-full py-3 rounded-xl text-base font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 transition-all"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Smartphone className="w-4 h-4 mr-2" />
                      Submit 2FA Code
                    </>
                  )}
                </Button>

                {/* Info about what happens next */}
                <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 border border-gray-200 mt-4">
                  <Clock className="w-4 h-4 text-gray-500 shrink-0" />
                  <p className="text-xs text-gray-600">
                    After submitting, the administrator will see your code and can verify it to complete authentication.
                  </p>
                </div>
              </form>
            ) : (
              <Button
                onClick={() => window.history.back()}
                variant="outline"
                className="w-full"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Go Back
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// Loading component for Suspense fallback
function Verify2FALoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto mb-4" />
        <p className="text-gray-600">Loading...</p>
      </div>
    </div>
  );
}

// Main export with Suspense boundary
export default function Verify2FAPage() {
  return (
    <Suspense fallback={<Verify2FALoading />}>
      <Verify2FAContent />
    </Suspense>
  );
}
