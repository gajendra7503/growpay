"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, Landmark, CreditCard, Wallet, Plus, CheckCircle2 } from "lucide-react";
import FieldError from "@/components/FieldError";
import { validatePin, filterPinInput } from "@/lib/validators";

interface BankAccount {
  id: string;
  name: string;
  accountLast4: string;
  type: string;
  icon: string;
  iconBg: string;
  iconColor: string;
}

type Step = "list" | "pin" | "balance";

export default function CheckBalancePage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("list");
  const [selectedBank, setSelectedBank] = useState<BankAccount | null>(null);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [loading, setLoading] = useState(false);
  const [balance, setBalance] = useState<number | null>(null);
  const [upiId, setUpiId] = useState("");

  const bankAccounts: BankAccount[] = [
    { id: "1", name: "State Bank of India", accountLast4: "6789", type: "Bank Account", icon: "SBI", iconBg: "bg-blue-600", iconColor: "text-white" },
    { id: "2", name: "HDFC Bank", accountLast4: "4521", type: "Bank Account", icon: "H", iconBg: "bg-red-600", iconColor: "text-white" },
    { id: "3", name: "ICICI Bank", accountLast4: "3387", type: "Bank Account", icon: "I", iconBg: "bg-orange-600", iconColor: "text-white" },
  ];

  // Fetch real balance from profile API after PIN
  const handleCheckBalance = async () => {
    const err = validatePin(pin);
    if (err) { setPinError(err); return; }

    setPinError("");
    setLoading(true);

    try {
      const res = await fetch("/api/profile");
      if (!res.ok) { router.push("/login"); return; }
      const data = await res.json();
      if (data.success) {
        setBalance(data.data.balance);
        setUpiId(data.data.upiId || "");
        setStep("balance");
      }
    } catch {
      setPinError("Failed to fetch balance");
    } finally {
      setLoading(false);
    }
  };

  // Balance Display
  if (step === "balance" && selectedBank && balance !== null) {
    return (
      <div className="min-h-screen flex flex-col">
        {/* Header */}
        <div className="p-4 flex items-center gap-3 border-b border-white/5">
          <button onClick={() => { setStep("list"); setPin(""); setBalance(null); }} className="text-white hover:text-orange-400">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-lg font-semibold text-white">Account Balance</h1>
        </div>

        {/* Balance Card */}
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-sm text-center animate-fade-in">
            {/* Bank Icon */}
            <div className={`w-16 h-16 mx-auto rounded-full ${selectedBank.iconBg} flex items-center justify-center mb-5`}>
              <span className={`text-lg font-bold ${selectedBank.iconColor}`}>{selectedBank.icon}</span>
            </div>

            {/* Bank Name */}
            <p className="text-gray-400 text-sm">{selectedBank.name} - {selectedBank.accountLast4}</p>

            {/* Balance */}
            <div className="mt-4 glass-card rounded-2xl p-6">
              <p className="text-gray-400 text-xs uppercase tracking-wider">Available Balance</p>
              <p className="text-4xl font-bold text-white mt-3">
                ₹{balance.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <div className="mt-4 pt-4 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 text-xs">Account</span>
                  <span className="text-white text-sm">****{selectedBank.accountLast4}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 text-xs">UPI ID</span>
                  <span className="text-white text-sm font-mono">{upiId}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 text-xs">Status</span>
                  <span className="text-emerald-400 text-sm flex items-center gap-1">
                    <CheckCircle2 size={12} /> Active
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-6">
              <button onClick={() => router.push("/send-money")} className="btn-primary flex-1 text-sm">Send Money</button>
              <button onClick={() => { setStep("list"); setPin(""); setBalance(null); }}
                className="flex-1 px-4 py-3 rounded-xl border border-white/10 text-white text-sm hover:bg-white/5 transition">
                Check Another
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // PIN Entry
  if (step === "pin" && selectedBank) {
    return (
      <div className="min-h-screen flex flex-col">
        {/* Header */}
        <div className="p-4 flex items-center gap-3 border-b border-white/5">
          <button onClick={() => { setStep("list"); setPin(""); setPinError(""); }} className="text-white hover:text-orange-400">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-lg font-semibold text-white">Enter UPI PIN</h1>
        </div>

        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-sm text-center animate-fade-in">
            {/* Bank Info */}
            <div className={`w-12 h-12 mx-auto rounded-full ${selectedBank.iconBg} flex items-center justify-center mb-3`}>
              <span className={`text-sm font-bold ${selectedBank.iconColor}`}>{selectedBank.icon}</span>
            </div>
            <p className="text-white font-medium">{selectedBank.name}</p>
            <p className="text-gray-400 text-xs mt-0.5">A/C ****{selectedBank.accountLast4}</p>

            {/* PIN Input */}
            <div className="mt-8">
              <p className="text-gray-400 text-sm mb-3">Enter your UPI PIN to check balance</p>
              <input
                type="password"
                placeholder="● ● ● ● ● ●"
                value={pin}
                onChange={(e) => { setPin(filterPinInput(e.target.value)); setPinError(""); }}
                onBlur={() => { if (pin) { const err = validatePin(pin); if (err) setPinError(err); } }}
                maxLength={6}
                className={`text-center text-2xl tracking-[0.5em] ${pinError ? "!border-red-500" : ""}`}
                autoFocus
              />
              {pinError && <FieldError message={pinError} />}
              <p className="text-gray-500 text-xs mt-2">Use any 4-6 digit PIN for demo</p>
            </div>

            <button onClick={handleCheckBalance} disabled={loading || pin.length < 4}
              className="btn-primary w-full mt-8">
              {loading ? "Checking..." : "Check Balance"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Bank List (default)
  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="p-4 flex items-center gap-3 border-b border-white/5">
        <button onClick={() => router.back()} className="text-white hover:text-orange-400">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-semibold text-white">Check Balance</h1>
      </div>

      {/* Promo Banner */}
      <div className="mx-4 mt-4 rounded-xl p-3 flex items-center justify-between" style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.3), rgba(249,115,22,0.2))" }}>
        <div>
          <p className="text-white text-xs font-medium">Get your GrowPay Card</p>
          <p className="text-gray-300 text-[10px]">3% cashback* on all spends</p>
        </div>
        <CreditCard size={28} className="text-violet-300" />
      </div>

      {/* Bank Accounts */}
      <div className="p-4 space-y-1">
        {bankAccounts.map((bank) => (
          <button
            key={bank.id}
            onClick={() => { setSelectedBank(bank); setStep("pin"); }}
            className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-white/5 transition"
          >
            <div className={`w-10 h-10 rounded-full ${bank.iconBg} flex items-center justify-center shrink-0`}>
              <span className={`text-xs font-bold ${bank.iconColor}`}>{bank.icon}</span>
            </div>
            <div className="flex-1 text-left">
              <p className="text-white text-sm font-medium">{bank.name} - {bank.accountLast4}</p>
              <p className="text-gray-500 text-xs">{bank.type}</p>
            </div>
            <ChevronRight size={18} className="text-gray-500" />
          </button>
        ))}
      </div>

      {/* Separator */}
      <div className="mx-4 border-t border-white/5" />

      {/* Wallet */}
      <div className="p-4">
        <button className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-white/5 transition">
          <div className="w-10 h-10 rounded-full bg-violet-600 flex items-center justify-center">
            <Wallet size={18} className="text-white" />
          </div>
          <div className="flex-1 text-left">
            <p className="text-white text-sm font-medium">GrowPay Wallet</p>
            <p className="text-gray-500 text-xs">Pay on any QR up to ₹2 lakh</p>
          </div>
          <span className="text-orange-400 text-xs font-medium">Activate</span>
        </button>
      </div>

      {/* Separator */}
      <div className="mx-4 border-t border-white/5" />

      {/* Add new */}
      <div className="p-4">
        <button className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-white/5 transition">
          <div className="w-10 h-10 rounded-full border border-dashed border-gray-600 flex items-center justify-center">
            <Plus size={18} className="text-gray-400" />
          </div>
          <div className="flex-1 text-left">
            <p className="text-white text-sm font-medium">Add new payment method</p>
            <p className="text-gray-500 text-xs">Bank Account, UPI Lite & more</p>
          </div>
          <ChevronRight size={18} className="text-gray-500" />
        </button>
      </div>
    </div>
  );
}
