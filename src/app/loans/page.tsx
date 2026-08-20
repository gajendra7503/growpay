"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import { ArrowLeft, User, TrendingUp, Coins, CreditCard, ChevronRight, CheckCircle2, Info } from "lucide-react";

interface LoanApp {
  id: string; loanType: string; amount: number; tenure: number;
  interestRate: number; emiAmount: number; status: string; referenceId: string; appliedAt: string;
}
interface CreditScore { score: number; rating: string; lastUpdated: string; provider: string; }
interface LoanSummary { total: number; active: number; totalDisbursed: number; totalEmi: number; }

const loanTypeConfig: Record<string, { icon: typeof User; label: string; color: string }> = {
  PERSONAL: { icon: User, label: "Personal Loan", color: "text-orange-400" },
  GOLD: { icon: Coins, label: "Gold Loan", color: "text-amber-400" },
  MUTUAL_FUND: { icon: TrendingUp, label: "MF Loan", color: "text-emerald-400" },
};

export default function LoansPage() {
  const router = useRouter();
  const [applications, setApplications] = useState<LoanApp[]>([]);
  const [creditScore, setCreditScore] = useState<CreditScore | null>(null);
  const [summary, setSummary] = useState<LoanSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [applyMode, setApplyMode] = useState(false);
  const [loanType, setLoanType] = useState("PERSONAL");
  const [amount, setAmount] = useState("");
  const [tenure, setTenure] = useState("12");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [applied, setApplied] = useState(false);

  const fetchData = async () => {
    const res = await fetch("/api/loans");
    if (!res.ok) { router.push("/login"); return; }
    const data = await res.json();
    if (data.success) {
      setApplications(data.data.applications);
      setCreditScore(data.data.creditScore);
      setSummary(data.data.summary);
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [router]);

  const handleApply = async () => {
    if (!amount || parseInt(amount) < 10000) { setError("Minimum loan amount is ₹10,000"); return; }
    setSubmitting(true); setError("");
    try {
      const res = await fetch("/api/loans/apply", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loanType, amount: parseInt(amount), tenure: parseInt(tenure) }),
      });
      const data = await res.json();
      if (data.success) { setApplied(true); }
      else { setError(data.message); }
    } catch { setError("Application failed"); }
    finally { setSubmitting(false); }
  };

  if (applied) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-card rounded-2xl p-8 text-center max-w-sm w-full animate-fade-in">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 flex items-center justify-center mb-4">
            <CheckCircle2 size={32} className="text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold text-white">Application Submitted!</h2>
          <p className="text-gray-400 mt-2">Your {loanTypeConfig[loanType]?.label} application for ₹{parseInt(amount).toLocaleString("en-IN")} has been submitted.</p>
          <p className="text-gray-500 text-xs mt-2">Expected approval within 24 hours</p>
          <button onClick={() => { setApplied(false); setApplyMode(false); setAmount(""); fetchData(); }} className="btn-primary w-full mt-6">Done</button>
        </div>
      </div>
    );
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-pulse text-orange-400">Loading...</div></div>;

  const statusColors: Record<string, string> = {
    PENDING: "bg-amber-500/20 text-amber-400",
    APPROVED: "bg-blue-500/20 text-blue-400",
    DISBURSED: "bg-emerald-500/20 text-emerald-400",
    REJECTED: "bg-red-500/20 text-red-400",
  };

  return (
    <div className="min-h-screen pb-20">
      <div className="p-4">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => router.back()} className="text-white hover:text-orange-400"><ArrowLeft size={20} /></button>
          <h1 className="text-xl font-bold text-white">Loans</h1>
        </div>

        {/* Credit Score */}
        {creditScore && (
          <div className="glass-card rounded-2xl p-5 mb-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: "conic-gradient(#10B981 75%, #374151 75%)" }}>
                  <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "var(--bg-card-solid)" }}>
                    <span className="text-emerald-400 text-xs font-bold">{creditScore.score}</span>
                  </div>
                </div>
                <div>
                  <p className="text-white font-medium text-sm">Credit Score</p>
                  <p className="text-emerald-400 text-xs">{creditScore.rating}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <CreditCard size={14} className="text-violet-400" />
                <span className="text-gray-400 text-xs">FREE</span>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-white/10 flex items-center gap-2">
              <Info size={12} className="text-gray-500" />
              <p className="text-gray-500 text-xs">Last updated: {creditScore.lastUpdated} · {creditScore.provider}</p>
            </div>
          </div>
        )}

        {/* Active Loans Summary */}
        {summary && summary.active > 0 && (
          <div className="glass-card rounded-2xl p-4 mb-5">
            <div className="grid grid-cols-3 gap-3">
              <div><p className="text-gray-500 text-xs">Active Loans</p><p className="text-white font-semibold">{summary.active}</p></div>
              <div><p className="text-gray-500 text-xs">Disbursed</p><p className="text-white font-semibold">₹{(summary.totalDisbursed / 1000).toFixed(0)}K</p></div>
              <div><p className="text-gray-500 text-xs">Monthly EMI</p><p className="text-orange-400 font-semibold">₹{summary.totalEmi.toLocaleString("en-IN")}</p></div>
            </div>
          </div>
        )}

        {/* Apply or View */}
        {!applyMode ? (
          <>
            {/* Apply Button */}
            <div className="glass-card rounded-xl p-4 mb-5 flex items-center justify-between" style={{ borderColor: "rgba(249,115,22,0.2)" }}>
              <div>
                <p className="text-white text-sm font-medium">Pre-approved loan available!</p>
                <p className="text-gray-400 text-xs mt-0.5">Get up to ₹10 Lakh at low interest</p>
              </div>
              <button onClick={() => setApplyMode(true)} className="px-3 py-1.5 rounded-full text-xs font-medium text-white" style={{ background: "var(--gradient-btn)" }}>Apply</button>
            </div>

            {/* Loan Types */}
            <h3 className="text-white font-semibold mb-3">Loan Options</h3>
            <div className="grid grid-cols-3 gap-3 mb-6">
              {Object.entries(loanTypeConfig).map(([type, config]) => {
                const Icon = config.icon;
                return (
                  <button key={type} onClick={() => { setLoanType(type); setApplyMode(true); }}
                    className="glass-card rounded-xl p-4 flex flex-col items-center gap-2 hover:border-orange-500/30 transition">
                    <Icon size={22} className={config.color} strokeWidth={1.8} />
                    <p className="text-white text-xs text-center">{config.label}</p>
                  </button>
                );
              })}
            </div>

            {/* My Applications */}
            <h3 className="text-white font-semibold mb-3">My Applications</h3>
            {applications.length === 0 ? (
              <div className="glass-card rounded-xl p-6 text-center"><p className="text-gray-400 text-sm">No loan applications yet</p></div>
            ) : (
              <div className="space-y-2">
                {applications.map((app) => {
                  const config = loanTypeConfig[app.loanType] || loanTypeConfig.PERSONAL;
                  const Icon = config.icon;
                  return (
                    <div key={app.id} className="glass-card rounded-xl p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Icon size={18} className={config.color} />
                        <div>
                          <p className="text-white text-sm font-medium">{config.label}</p>
                          <p className="text-gray-500 text-xs">₹{app.amount.toLocaleString("en-IN")} · {app.tenure}m · {app.interestRate}%</p>
                          <p className="text-gray-500 text-[10px]">{new Date(app.appliedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${statusColors[app.status] || ""}`}>{app.status}</span>
                        <p className="text-gray-400 text-xs mt-1">EMI ₹{app.emiAmount.toLocaleString("en-IN")}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <div className="glass-card rounded-2xl p-6 space-y-4 animate-fade-in">
            <div className="flex items-center gap-3 mb-2">
              <button onClick={() => { setApplyMode(false); setError(""); }} className="text-gray-400 hover:text-white"><ArrowLeft size={18} /></button>
              <p className="text-white font-medium">Apply for {loanTypeConfig[loanType]?.label}</p>
            </div>

            {/* Loan Type Selector */}
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(loanTypeConfig).map(([type, config]) => (
                <button key={type} onClick={() => setLoanType(type)}
                  className={`py-2 px-2 rounded-xl text-xs text-center border transition ${loanType === type ? "border-orange-500 text-white" : "border-white/10 text-gray-400"}`}>
                  {config.label}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Loan Amount (₹)</label>
              <input type="number" placeholder="Min ₹10,000" value={amount}
                onChange={(e) => setAmount(e.target.value)} min="10000" max="1000000" />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Tenure (months)</label>
              <div className="grid grid-cols-4 gap-2">
                {["6", "12", "24", "36"].map((t) => (
                  <button key={t} onClick={() => setTenure(t)}
                    className={`py-2 rounded-xl text-sm text-center border transition ${tenure === t ? "border-orange-500 text-white" : "border-white/10 text-gray-400"}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* EMI Preview */}
            {amount && parseInt(amount) >= 10000 && (
              <div className="bg-white/5 rounded-xl p-4">
                <p className="text-gray-400 text-xs mb-1">Estimated Monthly EMI</p>
                <p className="text-white font-bold text-lg">
                  ₹{(() => {
                    const r = (loanType === "GOLD" ? 7.5 : loanType === "MUTUAL_FUND" ? 9.0 : 10.5) / 12 / 100;
                    const n = parseInt(tenure);
                    const p = parseInt(amount);
                    return Math.round((p * r * Math.pow(1+r, n)) / (Math.pow(1+r, n) - 1)).toLocaleString("en-IN");
                  })()}
                </p>
                <p className="text-gray-500 text-xs mt-1">*Indicative. Actual EMI may vary.</p>
              </div>
            )}

            {error && <p className="text-red-400 text-sm">{error}</p>}

            <button onClick={handleApply} disabled={submitting} className="btn-primary w-full">
              {submitting ? "Submitting..." : "Apply for Loan"}
            </button>
          </div>
        )}
      </div>
      <BottomNav active="home" />
    </div>
  );
}
