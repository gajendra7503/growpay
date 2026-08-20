"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import FieldError from "@/components/FieldError";
import { validatePin, filterPinInput } from "@/lib/validators";
import { ArrowLeft, Car, Bike, HeartPulse, Shield, CheckCircle2 } from "lucide-react";

interface Plan {
  id: string;
  name: string;
  category: string;
  provider: string;
  coverAmount: number;
  premiumMonthly: number;
  premiumYearly: number;
  tenure: number;
  features: string[];
  description: string;
}

const categoryConfig: Record<string, { icon: typeof Car; label: string }> = {
  CAR: { icon: Car, label: "Car" },
  BIKE: { icon: Bike, label: "Bike" },
  HEALTH: { icon: HeartPulse, label: "Health" },
  LIFE: { icon: Shield, label: "Life" },
};

export default function InsurancePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [paymentMode, setPaymentMode] = useState("YEARLY");
  const [upiPin, setUpiPin] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState<{
    planName: string; policyNumber: string; coverAmount: number; premiumPaid: number;
  } | null>(null);

  useEffect(() => {
    const fetchPlans = async () => {
      setLoading(true);
      const url = category ? `/api/insurance?category=${category}` : "/api/insurance";
      const res = await fetch(url);
      if (!res.ok) { router.push("/login"); return; }
      const data = await res.json();
      if (data.success) setPlans(data.data);
      setLoading(false);
    };
    fetchPlans();
  }, [category, router]);

  const handleBuy = async () => {
    const errors: Record<string, string> = {};
    const pinErr = validatePin(upiPin);
    if (pinErr) errors.pin = pinErr;
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }

    setFieldErrors({});
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/insurance/buy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: selectedPlan!.id, paymentMode, upiPin }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess({
          planName: data.data.planName,
          policyNumber: data.data.policyNumber,
          coverAmount: data.data.coverAmount,
          premiumPaid: data.data.premiumPaid,
        });
      } else { setError(data.message); }
    } catch { setError("Purchase failed"); }
    finally { setSubmitting(false); }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-card rounded-2xl p-8 text-center max-w-sm w-full animate-fade-in">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 flex items-center justify-center mb-4">
            <CheckCircle2 size={32} className="text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold text-white">Policy Activated!</h2>
          <p className="text-gray-400 mt-2">{success.planName}</p>
          <p className="text-white font-semibold mt-1">Cover: ₹{success.coverAmount.toLocaleString("en-IN")}</p>
          <p className="text-gray-500 text-xs mt-1">Policy: {success.policyNumber}</p>
          <p className="text-gray-500 text-xs">Premium paid: ₹{success.premiumPaid.toLocaleString("en-IN")}</p>
          <div className="flex gap-3 mt-6">
            <button onClick={() => router.push("/my-policies")} className="btn-primary flex-1 text-sm">View Policies</button>
            <button onClick={() => router.push("/dashboard")} className="flex-1 px-4 py-3 rounded-xl border border-white/10 text-white text-sm">Home</button>
          </div>
        </div>
      </div>
    );
  }

  const categories = ["CAR", "BIKE", "HEALTH", "LIFE"];

  return (
    <div className="min-h-screen pb-20">
      <div className="p-4">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => router.back()} className="text-white hover:text-orange-400"><ArrowLeft size={20} /></button>
          <h1 className="text-xl font-bold text-white">Insurance</h1>
          <button onClick={() => router.push("/my-policies")} className="ml-auto text-orange-400 text-sm">My Policies</button>
        </div>

        {/* Category cards */}
        <div className="grid grid-cols-4 gap-3 mb-5">
          {categories.map((cat) => {
            const config = categoryConfig[cat];
            const Icon = config.icon;
            return (
              <button key={cat} onClick={() => setCategory(category === cat ? "" : cat)}
                className={`glass-card rounded-xl p-3 flex flex-col items-center gap-2 transition ${category === cat ? "!border-orange-500/50" : ""}`}>
                <Icon size={22} className={category === cat ? "text-orange-400" : "text-gray-400"} strokeWidth={1.8} />
                <span className={`text-xs ${category === cat ? "text-orange-400" : "text-gray-400"}`}>{config.label}</span>
              </button>
            );
          })}
        </div>

        {/* Plan list or buy form */}
        {!selectedPlan ? (
          <div className="space-y-3">
            {loading ? (
              <div className="text-center py-10 text-gray-400">Loading plans...</div>
            ) : plans.length === 0 ? (
              <div className="glass-card rounded-xl p-8 text-center"><p className="text-gray-400">No plans found</p></div>
            ) : (
              plans.map((plan) => {
                const config = categoryConfig[plan.category];
                const Icon = config?.icon || Shield;
                return (
                  <button key={plan.id} onClick={() => setSelectedPlan(plan)}
                    className="glass-card rounded-xl p-4 w-full text-left hover:border-orange-500/30 transition">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                        <Icon size={20} className="text-orange-400" strokeWidth={1.8} />
                      </div>
                      <div className="flex-1">
                        <p className="text-white font-medium text-sm">{plan.name}</p>
                        <p className="text-gray-400 text-xs mt-0.5">{plan.provider}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-xs text-violet-300">Cover ₹{(plan.coverAmount / 100000).toFixed(0)}L</span>
                          <span className="text-xs text-gray-400">₹{plan.premiumYearly.toLocaleString("en-IN")}/yr</span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        ) : (
          <div className="glass-card rounded-2xl p-6 space-y-4 animate-fade-in">
            <div className="flex items-center gap-3 mb-2">
              <button onClick={() => { setSelectedPlan(null); setError(""); setFieldErrors({}); }} className="text-gray-400 hover:text-white"><ArrowLeft size={18} /></button>
              <div>
                <p className="text-white font-medium">{selectedPlan.name}</p>
                <p className="text-gray-400 text-xs">{selectedPlan.provider} · {selectedPlan.tenure} year</p>
              </div>
            </div>

            {/* Plan details */}
            <div className="bg-white/5 rounded-xl p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-400 text-xs">Cover Amount</span>
                <span className="text-white text-sm font-medium">₹{selectedPlan.coverAmount.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 text-xs">Monthly Premium</span>
                <span className="text-white text-sm">₹{selectedPlan.premiumMonthly.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 text-xs">Yearly Premium</span>
                <span className="text-white text-sm">₹{selectedPlan.premiumYearly.toLocaleString("en-IN")}</span>
              </div>
            </div>

            {/* Features */}
            {selectedPlan.features.length > 0 && (
              <div className="space-y-1">
                <p className="text-gray-400 text-xs mb-2">Features</p>
                {selectedPlan.features.map((f, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <CheckCircle2 size={12} className="text-emerald-400 shrink-0" />
                    <span className="text-gray-300 text-xs">{f}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Payment mode */}
            <div>
              <label className="block text-sm text-gray-400 mb-2">Payment Mode</label>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setPaymentMode("MONTHLY")}
                  className={`p-3 rounded-xl text-center text-sm transition ${paymentMode === "MONTHLY" ? "text-white border-orange-500" : "text-gray-400 border-white/10"} border`}>
                  <p className="font-medium">Monthly</p>
                  <p className="text-xs mt-0.5">₹{selectedPlan.premiumMonthly.toLocaleString("en-IN")}</p>
                </button>
                <button onClick={() => setPaymentMode("YEARLY")}
                  className={`p-3 rounded-xl text-center text-sm transition ${paymentMode === "YEARLY" ? "text-white border-orange-500" : "text-gray-400 border-white/10"} border`}>
                  <p className="font-medium">Yearly</p>
                  <p className="text-xs mt-0.5">₹{selectedPlan.premiumYearly.toLocaleString("en-IN")}</p>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">UPI PIN</label>
              <input type="password" placeholder="Enter UPI PIN" value={upiPin}
                onChange={(e) => { setUpiPin(filterPinInput(e.target.value)); setFieldErrors((p) => ({...p, pin: ""})); }}
                onBlur={() => { if (upiPin) { const err = validatePin(upiPin); if (err) setFieldErrors((p) => ({...p, pin: err})); } }}
                maxLength={6} className={fieldErrors.pin ? "!border-red-500" : ""} />
              {fieldErrors.pin && <FieldError message={fieldErrors.pin} />}
            </div>

            {error && <FieldError message={error} />}

            <button onClick={handleBuy} disabled={submitting} className="btn-primary w-full">
              {submitting ? "Processing..." : `Pay ₹${(paymentMode === "MONTHLY" ? selectedPlan.premiumMonthly : selectedPlan.premiumYearly).toLocaleString("en-IN")}`}
            </button>
          </div>
        )}
      </div>
      <BottomNav active="home" />
    </div>
  );
}
