"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import { ArrowLeft, ArrowUpRight, ArrowDownLeft } from "lucide-react";

interface Transaction {
  id: string;
  amount: number;
  type: string;
  status: string;
  description: string;
  counterparty: string;
  isDebit: boolean;
  referenceId: string;
  createdAt: string;
}

export default function TransactionsPage() {
  const router = useRouter();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const url = filter
          ? `/api/payments/history?type=${filter}`
          : "/api/payments/history";
        const res = await fetch(url);
        if (!res.ok) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        if (data.success) {
          setTransactions(data.data.transactions);
        }
      } catch {
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, [filter, router]);

  const filters = [
    { key: "", label: "All" },
    { key: "SEND", label: "Sent" },
    { key: "RECEIVE", label: "Received" },
    { key: "BILL_PAYMENT", label: "Bills" },
  ];

  return (
    <div className="min-h-screen pb-20">
      <div className="p-4">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => router.back()} className="text-white hover:text-orange-400">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-bold text-white">Transaction History</h1>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-4">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-2 rounded-full text-sm transition ${
                filter === f.key
                  ? "text-white"
                  : "text-gray-400 hover:bg-white/10"
              }`}
              style={filter === f.key ? { background: "var(--gradient-btn)" } : { background: "var(--badge-bg)" }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Transaction List */}
        {loading ? (
          <div className="text-center py-10 text-gray-400">Loading...</div>
        ) : transactions.length === 0 ? (
          <div className="glass-card rounded-xl p-8 text-center">
            <p className="text-gray-400">No transactions found</p>
          </div>
        ) : (
          <div className="space-y-2">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="glass-card rounded-xl p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      tx.isDebit ? "bg-orange-500/20" : "bg-emerald-500/20"
                    }`}
                  >
                    {tx.isDebit ? <ArrowUpRight size={18} className="text-orange-400" /> : <ArrowDownLeft size={18} className="text-emerald-400" />}
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">{tx.counterparty}</p>
                    <p className="text-gray-400 text-xs">{tx.description}</p>
                    <p className="text-gray-500 text-[10px]">
                      {new Date(tx.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`font-semibold ${
                      tx.isDebit ? "text-orange-400" : "text-emerald-400"
                    }`}
                  >
                    {tx.isDebit ? "-" : "+"}₹{tx.amount.toLocaleString("en-IN")}
                  </p>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full ${
                      tx.status === "SUCCESS"
                        ? "bg-emerald-500/20 text-emerald-400"
                        : tx.status === "FAILED"
                        ? "bg-red-500/20 text-red-400"
                        : "bg-amber-500/20 text-amber-400"
                    }`}
                  >
                    {tx.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomNav active="transactions" />
    </div>
  );
}
