"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { validateMobile, validateOtp, filterMobileInput, filterOtpInput } from "@/lib/validators";
import ThemeToggle from "@/components/ThemeToggle";
import FieldError from "@/components/FieldError";
import FaceCapture from "@/components/FaceCapture";
import { ScanFace, Lock, ArrowLeft } from "lucide-react";

type Step = "phone" | "otp" | "face";

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [isNewUser, setIsNewUser] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [otpError, setOtpError] = useState("");

  const handleSendOtp = async () => {
    const err = validateMobile(phone);
    if (err) {
      setPhoneError(err);
      return;
    }
    setPhoneError("");
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, purpose: "login" }),
      });
      const data = await res.json();

      if (data.success) {
        setGeneratedOtp(data.data.otp);
        setIsNewUser(data.data.isNewUser);
        setStep("otp");
      } else {
        setError(data.message);
      }
    } catch {
      setError("Failed to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const err = validateOtp(otp);
    if (err) {
      setOtpError(err);
      return;
    }
    setOtpError("");
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code: otp, purpose: "login" }),
      });
      const data = await res.json();

      if (data.success) {
        if (data.data.isNewUser || !data.data.isProfileComplete) {
          router.push("/signup");
        } else {
          router.push("/dashboard");
        }
      } else {
        setError(data.message);
      }
    } catch {
      setError("Failed to verify OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleFaceLogin = async (faceDescriptor: number[]) => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/face-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, faceDescriptor }),
      });
      const data = await res.json();

      if (data.success) {
        router.push("/dashboard");
      } else {
        setError(data.message);
      }
    } catch {
      setError("Face recognition failed. Please try OTP login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      {/* Theme toggle top-right */}
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4" style={{ background: "var(--gradient-btn)" }}>
            <span className="text-2xl font-bold text-white">G</span>
          </div>
          <h1 className="text-3xl font-bold" style={{ background: "var(--gradient-hero)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>GrowPay</h1>
          <p className="text-gray-400 mt-2">Pay bills. Send money. Grow wealth.</p>
        </div>

        {/* Form Card */}
        <div className="glass-card rounded-2xl p-6">
          {step === "phone" && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-white">Login / Register</h2>
              <p className="text-gray-400 text-sm">Enter your mobile number to continue</p>

              <div className="flex gap-2">
                <div className="flex items-center px-3 rounded-xl bg-white/5 border border-white/10 text-gray-400">
                  +91
                </div>
                <input
                  type="tel"
                  placeholder="Enter mobile number"
                  value={phone}
                  onChange={(e) => { setPhone(filterMobileInput(e.target.value)); setPhoneError(""); }}
                  onBlur={() => { if (phone && phone.length > 0) { const err = validateMobile(phone); if (err) setPhoneError(err); } }}
                  maxLength={10}
                  className={`flex-1 ${phoneError ? "!border-red-500" : ""}`}
                />
              </div>
              {phoneError && <FieldError message={phoneError} />}

              {error && <FieldError message={error} />}

              <button
                onClick={handleSendOtp}
                disabled={loading || phone.length < 10}
                className="btn-primary w-full"
              >
                {loading ? "Sending OTP..." : "Get OTP"}
              </button>

              <div className="relative flex items-center my-4">
                <div className="flex-1 border-t border-white/10"></div>
                <span className="px-3 text-sm text-gray-500">or</span>
                <div className="flex-1 border-t border-white/10"></div>
              </div>

              <button
                onClick={() => {
                  const err = validateMobile(phone);
                  if (err) {
                    setPhoneError(err);
                    return;
                  }
                  setPhoneError("");
                  setStep("face");
                }}
                className="w-full px-4 py-3 rounded-xl border border-white/10 text-white hover:bg-white/5 transition flex items-center justify-center gap-2"
              >
                <ScanFace size={20} />
                Login with Face Recognition
              </button>
            </div>
          )}

          {step === "otp" && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-white">Verify OTP</h2>
              <p className="text-gray-400 text-sm">
                OTP sent to +91 {phone}
              </p>

              {/* Show OTP for mock purposes */}
              <div className="bg-violet-900/30 border border-violet-700/50 rounded-xl p-3">
                <p className="text-violet-300 text-sm flex items-center gap-2">
                  <Lock size={14} /> Mock OTP: <span className="font-mono font-bold text-lg">{generatedOtp}</span>
                </p>
                <p className="text-violet-300/70 text-xs mt-1">
                  (In production, this would be sent via SMS)
                </p>
              </div>

              <input
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => { setOtp(filterOtpInput(e.target.value)); setOtpError(""); }}
                onBlur={() => { if (otp && otp.length > 0) { const err = validateOtp(otp); if (err) setOtpError(err); } }}
                maxLength={6}
                className={`text-center text-2xl tracking-[0.5em] ${otpError ? "!border-red-500" : ""}`}
              />
              {otpError && <FieldError message={otpError} />}

              {error && <FieldError message={error} />}

              <button
                onClick={handleVerifyOtp}
                disabled={loading || otp.length !== 6}
                className="btn-primary w-full"
              >
                {loading ? "Verifying..." : isNewUser ? "Create Account" : "Login"}
              </button>

              <button
                onClick={() => { setStep("phone"); setOtp(""); setError(""); }}
                className="w-full text-gray-400 text-sm hover:text-white transition"
              >
                <span className="flex items-center justify-center gap-1"><ArrowLeft size={14} /> Change phone number</span>
              </button>
            </div>
          )}

          {step === "face" && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-white">Face Recognition</h2>
              <p className="text-gray-400 text-sm">Allow camera access and look straight at the camera.</p>

              <FaceCapture onCapture={handleFaceLogin} buttonLabel="Verify Face" />

              {error && <FieldError message={error} />}

              <button
                onClick={() => { setStep("phone"); setError(""); }}
                className="w-full text-gray-400 text-sm hover:text-white transition"
              >
                <span className="flex items-center justify-center gap-1"><ArrowLeft size={14} /> Use OTP instead</span>
              </button>
            </div>
          )}
        </div>

        <p className="text-center text-gray-500 text-xs mt-6">
          By continuing, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
}
