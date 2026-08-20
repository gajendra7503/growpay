"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import { validatePin, filterPinInput } from "@/lib/validators";
import FieldError from "@/components/FieldError";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

export default function SendMoneyPage() {
  const router = useRouter();
  const [receiverUpiId, setReceiverUpiId] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [upiPin, setUpiPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState<{
    referenceId: string;
    amount: number;
    receiverName: string;
  } | null>(null);

  const handleSend = async () => {
    const errors: Record<string, string> = {};

    if (!receiverUpiId) errors.upiId = "UPI ID is required";
    if (!amount || parseFloat(amount) <= 0) errors.amount = "Enter a valid amount";
    if (parseFloat(amount) > 100000) errors.amount = "Amount cannot exceed ₹1,00,000";

    const pinErr = validatePin(upiPin);
    if (pinErr) errors.pin = pinErr;

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/payments/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          receiverUpiId,
          amount: parseFloat(amount),
          description,
          upiPin,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setSuccess({
          referenceId: data.data.referenceId,
          amount: data.data.amount,
          receiverName: data.data.receiverName,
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
          <h2 className="text-xl font-bold text-white">Money Sent!</h2>
          <p className="text-gray-400 mt-2">
            ₹{success.amount.toLocaleString("en-IN")} sent to {success.receiverName}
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

  // Mock recent contacts
  const recentContacts = [
    { name: "Priya Sharma", upiId: "9876543211@growpay" },
    { name: "Rahul Verma", upiId: "9876543212@growpay" },
    { name: "Amit Patel", upiId: "9876543213@growpay" },
  ];

  return (
    <div className="min-h-screen pb-20">
      <div className="p-4">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => router.back()} className="text-white hover:text-orange-400">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-bold text-white">Send Money</h1>
        </div>

        {/* Recent Contacts */}
        <div className="mb-6">
          <h3 className="text-sm text-gray-400 mb-3">Recent</h3>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {recentContacts.map((contact) => (
              <button
                key={contact.upiId}
                onClick={() => setReceiverUpiId(contact.upiId)}
                className="flex flex-col items-center gap-2 min-w-[72px]"
              >
                <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: "var(--gradient-btn)" }}>
                  <span className="text-white font-bold text-sm">
                    {contact.name.split(" ").map((n) => n[0]).join("")}
                  </span>
                </div>
                <span className="text-xs text-gray-400 text-center">{contact.name.split(" ")[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Send Form */}
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">UPI ID / Phone@growpay</label>
            <input
              type="text"
              placeholder="Enter UPI ID (e.g. 9876543211@growpay)"
              value={receiverUpiId}
              onChange={(e) => { setReceiverUpiId(e.target.value); setFieldErrors((p) => ({...p, upiId: ""})); }}
              onBlur={() => { if (!receiverUpiId) setFieldErrors((p) => ({...p, upiId: "UPI ID is required"})); }}
              className={fieldErrors.upiId ? "!border-red-500" : ""}
            />
            {fieldErrors.upiId && <FieldError message={fieldErrors.upiId} />}
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Amount (₹)</label>
            <input
              type="number"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => { setAmount(e.target.value); setFieldErrors((p) => ({...p, amount: ""})); }}
              onBlur={() => { if (amount && (parseFloat(amount) <= 0 || parseFloat(amount) > 100000)) setFieldErrors((p) => ({...p, amount: "Amount must be between ₹1 and ₹1,00,000"})); }}
              min="1"
              max="100000"
              className={fieldErrors.amount ? "!border-red-500" : ""}
            />
            {fieldErrors.amount && <FieldError message={fieldErrors.amount} />}
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Note (optional)</label>
            <input
              type="text"
              placeholder="Add a note"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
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
            onClick={handleSend}
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? "Sending..." : `Send ₹${amount || "0"}`}
          </button>
        </div>
      </div>

      <BottomNav active="home" />
    </div>
  );
}
