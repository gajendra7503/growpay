"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import FieldError from "@/components/FieldError";
import { validatePin, filterPinInput } from "@/lib/validators";
import { ArrowLeft, Coins, CircleDollarSign, Sparkles, TrendingUp, TrendingDown, CheckCircle2 } from "lucide-react";

interface Holding {
  id: string; metalType: string; grams: number; buyPrice: number;
  totalCost: number; currentPrice: number; currentValue: number; purchasedAt: string;
}
interface Summary { totalGrams: number; totalCost: number; currentValue: number; currentPrice: number; change: number; }

const metalIcons: Record<string, typeof Coins> = { GOLD: Coins, SILVER: CircleDollarSign, PLATINUM: Sparkles };
const metalColors: Record<string, string> = { GOLD: "text-amber-400", SILVER: "text-gray-300", PLATINUM: "text-blue-300" };

export default function GoldPage() {
  const router = useRouter();
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [summary, setSummary] = useState<Record<string, Summary>>({});
  const [livePrices, setLivePrices] = useState<Record<string, { price: number; change: number }>>({});
  const [loading, setLoading] = useState(true);
  const [selectedMetal, setSelectedMetal] = useState("");
  const [amount, setAmount] = useState("");
  const [upiPin, setUpiPin] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState<{ metal: string; grams: number; amount: number } | null>(null);

  const fetchData = async () => {
    const res = await fetch("/api/gold");
    if (!res.ok) { router.push("/login"); return; }
    const data = await res.json();
    if (data.success) {
      setHoldings(data.data.holdings);
      setSummary(data.data.summary);
      setLivePrices(data.data.livePrices);
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [router]);

  const handleBuy = async () => {
    const errors: Record<string, string> = {};
    if (!amount || parseFloat(amount) < 10) errors.amount = "Minimum ₹10";
    const pinErr = validatePin(upiPin);
    if (pinErr) errors.pin = pinErr;
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }

    setFieldErrors({}); setSubmitting(true); setError("");
    try {
      const res = await fetch("/api/gold/buy", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ metalType: selectedMetal, amount: parseFloat(amount), upiPin }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess({ metal: selectedMetal, grams: data.data.grams, amount: data.data.amount });
      } else { setError(data.message); }
    } catch { setError("Purchase failed"); }
    finally { setSubmitting(false); }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-card rounded-2xl p-8 text-center max-w-sm w-full animate-fade-in">
          <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/20 flex items-center justify-center mb-4">
            <CheckCircle2 size={32} className="text-amber-400" />
          </div>
          <h2 className="text-xl font-bold text-white">Purchase Successful!</h2>
          <p className="text-gray-400 mt-2">{success.grams.toFixed(4)}g of {success.metal} purchased</p>
          <p className="text-white font-semibold mt-1">₹{success.amount.toLocaleString("en-IN")}</p>
          <button onClick={() => { setSuccess(null); setSelectedMetal(""); setAmount(""); setUpiPin(""); fetchData(); }} className="btn-primary w-full mt-6">Done</button>
        </div>
      </div>
    );
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-pulse text-orange-400">Loading...</div></div>;

  const metals = [
    { type: "GOLD", name: "24K Gold", unit: "per gram" },
    { type: "SILVER", name: "Pure Silver", unit: "per gram" },
    { type: "PLATINUM", name: "Platinum", unit: "per gram" },
  ];

  return (
    <div className="min-h-screen pb-20">
      <div className="p-4">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => router.back()} className="text-white hover:text-orange-400"><ArrowLeft size={20} /></button>
          <h1 className="text-xl font-bold text-white">Gold, Silver & Platinum</h1>
        </div>

        {/* Live Prices */}
        <div className="glass-card rounded-2xl p-4 mb-5">
          <p className="text-gray-400 text-xs mb-3">Live Prices</p>
          <div className="space-y-3">
            {metals.map((m) => {
              const Icon = metalIcons[m.type] || Coins;
              const price = livePrices[m.type]?.price || 0;
              const change = livePrices[m.type]?.change || 0;
              return (
                <div key={m.type} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Icon size={20} className={metalColors[m.type]} />
                    <div>
                      <p className="text-white text-sm font-medium">{m.name}</p>
                      <p className="text-gray-500 text-xs">{m.unit}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-white text-sm font-semibold">₹{price.toLocaleString("en-IN")}</p>
                    <p className={`text-xs flex items-center gap-0.5 justify-end ${change >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {change >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />} {change >= 0 ? "+" : ""}{change}%
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Buy Form or Holdings */}
        {!selectedMetal ? (
          <>
            <h3 className="text-white font-semibold mb-3">Buy Now</h3>
            <div className="grid grid-cols-3 gap-3 mb-6">
              {metals.map((m) => {
                const Icon = metalIcons[m.type] || Coins;
                return (
                  <button key={m.type} onClick={() => setSelectedMetal(m.type)}
                    className="glass-card rounded-xl p-4 flex flex-col items-center gap-2 hover:border-orange-500/30 transition">
                    <Icon size={28} className={metalColors[m.type]} strokeWidth={1.5} />
                    <p className="text-white text-xs font-medium">{m.name}</p>
                    <p className="text-gray-400 text-[10px]">From ₹10</p>
                  </button>
                );
              })}
            </div>

            {/* Holdings */}
            <h3 className="text-white font-semibold mb-3">Your Holdings</h3>
            {Object.keys(summary).length === 0 ? (
              <div className="glass-card rounded-xl p-6 text-center"><p className="text-gray-400 text-sm">No holdings yet. Start buying!</p></div>
            ) : (
              <div className="space-y-2">
                {Object.entries(summary).map(([type, data]) => {
                  const Icon = metalIcons[type] || Coins;
                  const returns = data.currentValue - data.totalCost;
                  return (
                    <div key={type} className="glass-card rounded-xl p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Icon size={20} className={metalColors[type]} />
                        <div>
                          <p className="text-white text-sm font-medium">{type}</p>
                          <p className="text-gray-500 text-xs">{data.totalGrams.toFixed(4)} grams</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-white text-sm font-semibold">₹{data.currentValue.toFixed(0)}</p>
                        <p className={`text-xs ${returns >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                          {returns >= 0 ? "+" : ""}₹{returns.toFixed(0)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Recent Purchases */}
            {holdings.length > 0 && (
              <>
                <h3 className="text-white font-semibold mt-6 mb-3">Purchase History</h3>
                <div className="space-y-2">
                  {holdings.slice(0, 5).map((h) => (
                    <div key={h.id} className="glass-card rounded-xl p-3 flex items-center justify-between">
                      <div>
                        <p className="text-white text-xs font-medium">{h.metalType} - {h.grams.toFixed(4)}g</p>
                        <p className="text-gray-500 text-[10px]">{new Date(h.purchasedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                      </div>
                      <p className="text-white text-xs font-medium">₹{h.totalCost.toLocaleString("en-IN")}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="glass-card rounded-2xl p-6 space-y-4 animate-fade-in">
            <div className="flex items-center gap-3 mb-2">
              <button onClick={() => { setSelectedMetal(""); setError(""); setFieldErrors({}); }} className="text-gray-400 hover:text-white"><ArrowLeft size={18} /></button>
              <div>
                <p className="text-white font-medium">Buy {metals.find((m) => m.type === selectedMetal)?.name}</p>
                <p className="text-gray-400 text-xs">₹{livePrices[selectedMetal]?.price.toLocaleString("en-IN")} per gram</p>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {["100", "500", "1000", "5000"].map((a) => (
                <button key={a} onClick={() => { setAmount(a); setFieldErrors((p) => ({...p, amount: ""})); }}
                  className={`py-2 rounded-xl text-xs text-center border transition ${amount === a ? "border-orange-500 text-white" : "border-white/10 text-gray-400"}`}>
                  ₹{parseInt(a).toLocaleString("en-IN")}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Amount (₹)</label>
              <input type="number" placeholder="Min ₹10" value={amount}
                onChange={(e) => { setAmount(e.target.value); setFieldErrors((p) => ({...p, amount: ""})); }}
                onBlur={() => { if (amount && parseFloat(amount) < 10) setFieldErrors((p) => ({...p, amount: "Minimum ₹10"})); }}
                className={fieldErrors.amount ? "!border-red-500" : ""} min="10" />
              {fieldErrors.amount && <FieldError message={fieldErrors.amount} />}
              {amount && parseFloat(amount) >= 10 && livePrices[selectedMetal] && (
                <p className="text-gray-500 text-xs mt-1">You will get {(parseFloat(amount) / livePrices[selectedMetal].price).toFixed(4)}g</p>
              )}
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
              {submitting ? "Processing..." : `Buy ₹${amount || "0"}`}
            </button>
          </div>
        )}
      </div>
      <BottomNav active="home" />
    </div>
  );
}
