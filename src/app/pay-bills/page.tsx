"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import { validatePin, filterPinInput } from "@/lib/validators";
import FieldError from "@/components/FieldError";
import { ArrowLeft, CheckCircle2, Zap, Droplets, Flame, Globe, Smartphone, Tv, Shield } from "lucide-react";

interface Biller {
  id: string;
  name: string;
  category: string;
  icon: string;
  description: string;
}

import type { LucideIcon } from "lucide-react";

const categoryIconMap: Record<string, LucideIcon> = {
  ELECTRICITY: Zap,
  WATER: Droplets,
  GAS: Flame,
  INTERNET: Globe,
  MOBILE: Smartphone,
  DTH: Tv,
  INSURANCE: Shield,
};

function CategoryIcon({ category, size = 20 }: { category: string; size?: number }) {
  const Icon = categoryIconMap[category] || Globe;
  return <Icon size={size} className="text-orange-400" strokeWidth={1.8} />;
}

export default function PayBillsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [billers, setBillers] = useState<Biller[]>([]);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "");
  const [selectedBiller, setSelectedBiller] = useState<Biller | null>(null);
  const [accountNumber, setAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [upiPin, setUpiPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState<{ referenceId: string; amount: number } | null>(null);

  useEffect(() => {
    const fetchBillers = async () => {
      const url = selectedCategory
        ? `/api/billers?category=${selectedCategory}`
        : "/api/billers";
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setBillers(data.data);
      }
    };
    fetchBillers();
  }, [selectedCategory]);

  const handlePayBill = async () => {
    const errors: Record<string, string> = {};

    if (!selectedBiller) errors.biller = "Select a biller";
    if (!accountNumber) errors.account = "Account number is required";
    if (!amount || parseFloat(amount) <= 0) errors.amount = "Enter a valid amount";

    const pinErr = validatePin(upiPin);
    if (pinErr) errors.pin = pinErr;

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    const biller = selectedBiller;
    if (!biller) return;
    setFieldErrors({});
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/payments/pay-bill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          billerId: biller.id,
          amount: parseFloat(amount),
          accountNumber,
          upiPin,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setSuccess({
          referenceId: data.data.referenceId,
          amount: data.data.amount,
        });
      } else {
        setError(data.message);
      }
    } catch {
      setError("Payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-card rounded-2xl p-8 text-center max-w-sm w-full animate-fade-in">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 flex items-center justify-center mb-4">
            <CheckCircle2 size={32} className="text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold text-white">Payment Successful!</h2>
          <p className="text-gray-400 mt-2">
            ₹{success.amount.toLocaleString("en-IN")} paid to {selectedBiller?.name}
          </p>
          <p className="text-gray-500 text-xs mt-2">Ref: {success.referenceId}</p>
          <button
            onClick={() => router.push("/dashboard")}
            className="btn-primary w-full mt-6"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const categories = ["ELECTRICITY", "WATER", "GAS", "INTERNET", "MOBILE", "DTH", "INSURANCE"];

  return (
    <div className="min-h-screen pb-20">
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => router.back()}
            className="text-white hover:text-orange-400"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-bold text-white">Pay Bills</h1>
        </div>

        {/* Category Filters */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-4 no-scrollbar">
          <button
            onClick={() => setSelectedCategory("")}
            className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition ${
              !selectedCategory
                ? "text-white"
                : "text-gray-400 hover:bg-white/10"
            }`}
            style={!selectedCategory ? { background: "var(--gradient-btn)" } : { background: "var(--badge-bg)" }}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition flex items-center gap-1 ${
                selectedCategory === cat
                  ? "text-white"
                  : "text-gray-400 hover:bg-white/10"
              }`}
              style={selectedCategory === cat ? { background: "var(--gradient-btn)" } : { background: "var(--badge-bg)" }}
            >
              <CategoryIcon category={cat} size={14} /> {cat.charAt(0) + cat.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        {/* Biller Selection / Payment Form */}
        {!selectedBiller ? (
          <div className="space-y-2">
            {billers.length === 0 ? (
              <div className="glass-card rounded-xl p-8 text-center">
                <p className="text-gray-400">No billers found</p>
              </div>
            ) : (
              billers.map((biller) => (
                <button
                  key={biller.id}
                  onClick={() => setSelectedBiller(biller)}
                  className="glass-card rounded-xl p-4 w-full flex items-center gap-3 hover:bg-white/5 transition"
                >
                  <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center">
                    <CategoryIcon category={biller.category} size={22} />
                  </div>
                  <div className="text-left">
                    <p className="text-white font-medium">{biller.name}</p>
                    <p className="text-gray-400 text-xs">{biller.description}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        ) : (
          <div className="glass-card rounded-2xl p-6 space-y-4 animate-fade-in">
            <div className="flex items-center gap-3 mb-4">
              <button
                onClick={() => setSelectedBiller(null)}
                className="text-gray-400 hover:text-white"
              >
                <ArrowLeft size={18} />
              </button>
              <div>
                <p className="text-white font-medium">{selectedBiller.name}</p>
                <p className="text-gray-400 text-xs">{selectedBiller.category}</p>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Account / Consumer Number</label>
              <input
                type="text"
                placeholder="Enter account number"
                value={accountNumber}
                onChange={(e) => { setAccountNumber(e.target.value); setFieldErrors((p) => ({...p, account: ""})); }}
                onBlur={() => { if (!accountNumber) setFieldErrors((p) => ({...p, account: "Account number is required"})); }}
                className={fieldErrors.account ? "!border-red-500" : ""}
              />
              {fieldErrors.account && <FieldError message={fieldErrors.account} />}
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Amount (₹)</label>
              <input
                type="number"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => { setAmount(e.target.value); setFieldErrors((p) => ({...p, amount: ""})); }}
                onBlur={() => { if (amount && parseFloat(amount) <= 0) setFieldErrors((p) => ({...p, amount: "Enter a valid amount"})); }}
                min="1"
                className={fieldErrors.amount ? "!border-red-500" : ""}
              />
              {fieldErrors.amount && <FieldError message={fieldErrors.amount} />}
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">UPI PIN</label>
              <input
                type="password"
                placeholder="Enter UPI PIN"
                value={upiPin}
                onChange={(e) => { setUpiPin(filterPinInput(e.target.value)); setFieldErrors((p) => ({...p, pin: ""})); }}
                onBlur={() => { if (upiPin) { const err = validatePin(upiPin); if (err) setFieldErrors((p) => ({...p, pin: err})); } }}
                maxLength={6}
                className={fieldErrors.pin ? "!border-red-500" : ""}
              />
              {fieldErrors.pin && <FieldError message={fieldErrors.pin} />}
              <p className="text-gray-500 text-xs mt-1">Use any PIN for mock payment (4-6 digits)</p>
            </div>

            {error && <FieldError message={error} />}

            <button
              onClick={handlePayBill}
              disabled={loading}
              className="btn-primary w-full"
            >
              {loading ? "Processing..." : `Pay ₹${amount || "0"}`}
            </button>
          </div>
        )}
      </div>

      <BottomNav active="home" />
    </div>
  );
}
