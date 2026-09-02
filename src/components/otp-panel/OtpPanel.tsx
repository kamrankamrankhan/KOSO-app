"use client";

import { useState, useCallback, useEffect } from "react";
import {
  ShieldCheck,
  Plus,
  Copy,
  Trash2,
  Loader2,
  Check,
  Clock,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { toast } from "sonner";

interface OtpCode {
  id: string;
  label: string;
  code: string;
  createdAt: string;
  updatedAt: string;
}

export function OtpPanel() {
  const [otpCodes, setOtpCodes] = useState<OtpCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Form state
  const [currentOtp, setCurrentOtp] = useState("");
  const [label, setLabel] = useState("");
  const [showForm, setShowForm] = useState(false);
  
  // Copy state
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadOtpCodes = useCallback(async () => {
    try {
      const res = await fetch("/api/otp-codes");
      if (res.ok) {
        const data = await res.json();
        setOtpCodes(data);
      }
    } catch (error) {
      console.error("Failed to load OTP codes:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOtpCodes();
  }, [loadOtpCodes]);

  const handleSave = async () => {
    if (!currentOtp || currentOtp.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP code");
      return;
    }

    if (!label.trim()) {
      toast.error("Please enter a label for this OTP");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/otp-codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: label.trim(),
          code: currentOtp,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save OTP");
      }

      toast.success("OTP code saved successfully!");
      setCurrentOtp("");
      setLabel("");
      setShowForm(false);
      await loadOtpCodes();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save OTP");
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async (code: string, id: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      toast.success("OTP copied to clipboard!");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this OTP code?")) return;

    try {
      const res = await fetch(`/api/otp-codes/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("OTP code deleted");
        setOtpCodes((prev) => prev.filter((otp) => otp.id !== id));
      } else {
        throw new Error("Failed to delete");
      }
    } catch {
      toast.error("Failed to delete OTP code");
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString([], { 
      month: "short", 
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-[#E8EAED] p-6">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-[#D93025]" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-[#E8EAED] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8EAED] bg-gradient-to-r from-[#FFF8F8] to-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#D93025]/10 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-[#D93025]" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#202124]">OTP Vault</h2>
            <p className="text-xs text-[#5F6368]">
              {otpCodes.length} saved{otpCodes.length === 1 ? "code" : "codes"}
            </p>
          </div>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
            showForm
              ? "bg-gray-100 text-gray-700 hover:bg-gray-200"
              : "bg-[#D93025] hover:bg-[#B71C1C] text-white"
          }`}
        >
          {showForm ? (
            <>
              <X className="w-4 h-4 mr-1.5" />
              Cancel
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 mr-1.5" />
              Add OTP
            </>
          )}
        </Button>
      </div>

      {/* Add OTP Form */}
      {showForm && (
        <div className="px-5 py-4 border-b border-[#E8EAED] bg-[#FAFBFC]">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="otp-label"
                className="block text-xs font-semibold text-[#5F6368] mb-1.5 uppercase tracking-wide"
              >
                Label / Description
              </label>
              <Input
                id="otp-label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g., Google Auth, Bank App, Email..."
                className="border-[#DADCE0] focus:border-[#D93025] focus:ring-[#D93025]/20"
                maxLength={50}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5F6368] mb-2 uppercase tracking-wide">
                6-Digit OTP Code
              </label>
              <InputOTP
                maxLength={6}
                value={currentOtp}
                onChange={setCurrentOtp}
                className="justify-start gap-2"
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} className="h-11 w-11 text-base border-[#DADCE0] data-[active=true]:border-[#D93025] data-[active=true]:ring-[#D93025]/20" />
                  <InputOTPSlot index={1} className="h-11 w-11 text-base border-[#DADCE0] data-[active=true]:border-[#D93025] data-[active=true]:ring-[#D93025]/20" />
                  <InputOTPSlot index={2} className="h-11 w-11 text-base border-[#DADCE0] data-[active=true]:border-[#D93025] data-[active=true]:ring-[#D93025]/20" />
                </InputOTPGroup>
                <InputOTPGroup>
                  <InputOTPSlot index={3} className="h-11 w-11 text-base border-[#DADCE0] data-[active=true]:border-[#D93025] data-[active=true]:ring-[#D93025]/20" />
                  <InputOTPSlot index={4} className="h-11 w-11 text-base border-[#DADCE0] data-[active=true]:border-[#D93025] data-[active=true]:ring-[#D93025]/20" />
                  <InputOTPSlot index={5} className="h-11 w-11 text-base border-[#DADCE0] data-[active=true]:border-[#D93025] data-[active=true]:ring-[#D93025]/20" />
                </InputOTPGroup>
              </InputOTP>
            </div>

            <Button
              onClick={handleSave}
              disabled={saving || !currentOtp || currentOtp.length !== 6 || !label.trim()}
              className="w-full bg-[#D93025] hover:bg-[#B71C1C] disabled:opacity-60 text-white rounded-full py-2.5 text-sm font-semibold transition-colors"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 mr-2" />
                  Save to Vault
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* OTP Codes List */}
      <div className="divide-y divide-[#F1F3F4]">
        {otpCodes.length === 0 ? (
          <div className="py-16 px-5 text-center">
            <div className="w-16 h-16 rounded-full bg-[#F1F3F4] flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="w-7 h-7 text-[#9AA0A6]" />
            </div>
            <h3 className="text-base font-semibold text-[#202124] mb-1">
              No OTP codes saved yet
            </h3>
            <p className="text-sm text-[#5F6368] mb-4">
              Click &quot;Add OTP&quot; to save your first 6-digit verification code
            </p>
            <Button
              onClick={() => setShowForm(true)}
              variant="outline"
              className="rounded-full border-[#DADCE0] text-[#1967D2] hover:bg-[#F8FBFF]"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Add your first OTP
            </Button>
          </div>
        ) : (
          <div className="max-h-[400px] overflow-y-auto">
            {otpCodes.map((otp) => (
              <div
                key={otp.id}
                className="flex items-center justify-between px-5 py-3.5 hover:bg-[#F8F9FA] transition-colors group"
              >
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-lg bg-[#E8F5E9] flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-[#2E7D32]">
                      {otp.code.substring(0, 3)}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#202124] truncate">
                      {otp.label}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-lg font-mono font-bold text-[#D93025] tracking-wider">
                        {otp.code}
                      </span>
                      <span className="text-[10px] text-[#80868B] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(otp.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => handleCopy(otp.code, otp.id)}
                    className="p-2 rounded-lg hover:bg-[#E8F5E9] text-[#5F6368] hover:text-[#2E7D32] transition-colors cursor-pointer"
                    title="Copy to clipboard"
                  >
                    {copiedId === otp.id ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(otp.id)}
                    className="p-2 rounded-lg hover:bg-[#FEEBE6] text-[#5F6368] hover:text-[#D93025] transition-colors cursor-pointer"
                    title="Delete OTP"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      {otpCodes.length > 0 && (
        <div className="px-5 py-3 bg-[#F8F9FA] border-t border-[#E8EAED]">
          <p className="text-[11px] text-[#80868B] text-center">
            Click on any row to reveal actions • Codes are stored locally
          </p>
        </div>
      )}
    </div>
  );
}
