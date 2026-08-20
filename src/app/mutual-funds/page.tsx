"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import FieldError from "@/components/FieldError";
import { validatePin, filterPinInput } from "@/lib/validators";
import { ArrowLeft, TrendingUp, ChevronRight, CheckCircle2 } from "lucide-react";

interface Fund {
  id: string;
  name: string;
  category: string;
  fundHouse: string;
  nav: number;
  returnOneYear: number | null;
  returnThreeYear: number | null;
  returnFiveYear: number | null;
  riskLevel: string;
  minInvestment: number;
  description: string;
}

export default function MutualFundsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [funds, setFunds] = useState<Fund[]>([]);
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [selectedFund, setSelectedFund] = useState<Fund | null>(null);
  const [amount, setAmount] = useState("");
  const [sipEnabled, setSipEnabled] = useState(false);
  const [upiPin, setUpiPin] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState<{ fundName: string; amount: number; units: number; referenceId: string } | null>(null);

  useEffect(() => {
    const fetchFunds = async () => {
      setLoading(true);
      const url = category ? `/api/mutual-funds?category=${category}` : "/api/mutual-funds";
      const res = await fetch(url);
      if (!res.ok) { router.push("/login"); return; }
      const data = await res.json();
      if (data.success) setFunds(data.data);
      setLoading(false);
    };
    fetchFunds();
  }, [category, router]);

  const handleInvest = async () => {
    const errors: Record<string, string> = {};
    if (!amount || parseFloat(amount) <= 0) errors.amount = "Enter a valid amount";
    if (selectedFund && parseFloat(amount) < selectedFund.minInvestment) errors.amount = `Minimum ₹${selectedFund.minInvestment}`;
    const pinErr = validatePin(upiPin);
    if (pinErr) errors.pin = pinErr;
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }

    setFieldErrors({});
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/mutual-funds/invest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fundId: selectedFund!.id, amount: parseFloat(amount), sipEnabled, upiPin }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess({ fundName: data.data.fundName, amount: data.data.amount, units: data.data.units, referenceId: data.data.referenceId });
      } else {
        setError(data.message);
      }
    } catch { setError("Investment failed"); }
    finally { setSubmitting(false); }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-card rounded-2xl p-8 text-center max-w-sm w-full animate-fade-in">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 flex items-center justify-center mb-4">
            <CheckCircle2 size={32} className="text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold text-white">Investment Successful!</h2>
          <p className="text-gray-400 mt-2">₹{success.amount.toLocaleString("en-IN")} invested in {success.fundName}</p>
          <p className="text-gray-500 text-xs mt-1">{success.units.toFixed(4)} units purchased</p>
          <p className="text-gray-500 text-xs mt-1">Ref: {success.referenceId}</p>
          <div className="flex gap-3 mt-6">
            <button onClick={() => router.push("/my-investments")} className="btn-primary flex-1 text-sm">View Portfolio</button>
            <button onClick={() => router.push("/dashboard")} className="flex-1 px-4 py-3 rounded-xl border border-white/10 text-white text-sm">Home</button>
          </div>
        </div>
      </div>
    );
  }

  const categories = ["EQUITY", "DEBT", "HYBRID", "INDEX", "ELSS"];
  const riskColors: Record<string, string> = { LOW: "text-emerald-400", MODERATE: "text-amber-400", HIGH: "text-orange-400" };

  return (
    <div className="min-h-screen pb-20">
      <div className="p-4">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => router.back()} className="text-white hover:text-orange-400"><ArrowLeft size={20} /></button>
          <h1 className="text-xl font-bold text-white">Mutual Funds</h1>
          <button onClick={() => router.push("/my-investments")} className="ml-auto text-orange-400 text-sm">My Investments</button>
        </div>

        {/* Category filters */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-4">
          <button onClick={() => setCategory("")}
            className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition ${!category ? "text-white" : "text-gray-400"}`}
            style={!category ? { background: "var(--gradient-btn)" } : { background: "var(--badge-bg)" }}>All</button>
          {categories.map((cat) => (
            <button key={cat} onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition ${category === cat ? "text-white" : "text-gray-400"}`}
              style={category === cat ? { background: "var(--gradient-btn)" } : { background: "var(--badge-bg)" }}>{cat}</button>
          ))}
        </div>

        {/* Fund list or invest form */}
        {!selectedFund ? (
          <div className="space-y-3">
            {loading ? (
              <div className="text-center py-10 text-gray-400">Loading funds...</div>
            ) : funds.length === 0 ? (
              <div className="glass-card rounded-xl p-8 text-center"><p className="text-gray-400">No funds found</p></div>
            ) : (
              funds.map((fund) => (
                <button key={fund.id} onClick={() => setSelectedFund(fund)} className="glass-card rounded-xl p-4 w-full text-left hover:border-orange-500/30 transition">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-white font-medium text-sm">{fund.name}</p>
                      <p className="text-gray-400 text-xs mt-0.5">{fund.fundHouse}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-gray-300">{fund.category}</span>
                        <span className={`text-xs ${riskColors[fund.riskLevel]}`}>{fund.riskLevel} Risk</span>
                      </div>
                    </div>
                    <div className="text-right">
                      {fund.returnOneYear && (
                        <p className="text-emerald-400 font-semibold text-sm flex items-center gap-1">
                          <TrendingUp size={12} /> {fund.returnOneYear}%
                        </p>
                      )}
                      <p className="text-gray-500 text-[10px] mt-0.5">1Y Return</p>
                      <p className="text-gray-400 text-xs mt-1">NAV ₹{fund.nav.toFixed(2)}</p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        ) : (
          <div className="glass-card rounded-2xl p-6 space-y-4 animate-fade-in">
            <div className="flex items-center gap-3 mb-2">
              <button onClick={() => { setSelectedFund(null); setError(""); setFieldErrors({}); }} className="text-gray-400 hover:text-white"><ArrowLeft size={18} /></button>
              <div>
                <p className="text-white font-medium">{selectedFund.name}</p>
                <p className="text-gray-400 text-xs">{selectedFund.fundHouse} · NAV ₹{selectedFund.nav.toFixed(2)}</p>
              </div>
            </div>

            {/* Fund details */}
            <div className="grid grid-cols-3 gap-2 bg-white/5 rounded-xl p-3">
              <div className="text-center">
                <p className="text-emerald-400 font-semibold text-sm">{selectedFund.returnOneYear || "—"}%</p>
                <p className="text-gray-500 text-[10px]">1Y</p>
              </div>
              <div className="text-center">
                <p className="text-emerald-400 font-semibold text-sm">{selectedFund.returnThreeYear || "—"}%</p>
                <p className="text-gray-500 text-[10px]">3Y</p>
              </div>
              <div className="text-center">
                <p className="text-emerald-400 font-semibold text-sm">{selectedFund.returnFiveYear || "—"}%</p>
                <p className="text-gray-500 text-[10px]">5Y</p>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Investment Amount (₹)</label>
              <input type="number" placeholder={`Min ₹${selectedFund.minInvestment}`} value={amount}
                onChange={(e) => { setAmount(e.target.value); setFieldErrors((p) => ({...p, amount: ""})); }}
                onBlur={() => { if (amount && parseFloat(amount) < selectedFund.minInvestment) setFieldErrors((p) => ({...p, amount: `Minimum ₹${selectedFund.minInvestment}`})); }}
                className={fieldErrors.amount ? "!border-red-500" : ""} min={selectedFund.minInvestment} />
              {fieldErrors.amount && <FieldError message={fieldErrors.amount} />}
            </div>

            <div className="flex items-center justify-between bg-white/5 rounded-xl p-3">
              <div>
                <p className="text-white text-sm">Enable SIP</p>
                <p className="text-gray-500 text-xs">Monthly auto-invest</p>
              </div>
              <button onClick={() => setSipEnabled(!sipEnabled)}
                className={`w-12 h-6 rounded-full transition-colors ${sipEnabled ? "bg-orange-500" : "bg-gray-600"}`}>
                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${sipEnabled ? "translate-x-6" : "translate-x-0.5"}`} />
              </button>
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

            <button onClick={handleInvest} disabled={submitting} className="btn-primary w-full">
              {submitting ? "Investing..." : `Invest ₹${amount || "0"}`}
            </button>
          </div>
        )}
      </div>
      <BottomNav active="home" />
    </div>
  );
}
