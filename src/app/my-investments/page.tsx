"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import { ArrowLeft, TrendingUp, TrendingDown, PieChart, Plus } from "lucide-react";

interface Investment {
  id: string;
  fundName: string;
  fundHouse: string;
  category: string;
  riskLevel: string;
  invested: number;
  currentValue: number;
  returns: number;
  returnPct: number;
  units: number;
  sipEnabled: boolean;
  investedAt: string;
}

interface Summary {
  totalInvested: number;
  totalCurrentValue: number;
  totalReturns: number;
  totalReturnPct: number;
  count: number;
}

export default function MyInvestmentsPage() {
  const router = useRouter();
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch("/api/mutual-funds/my-investments");
      if (!res.ok) { router.push("/login"); return; }
      const data = await res.json();
      if (data.success) {
        setInvestments(data.data.investments);
        setSummary(data.data.summary);
      }
      setLoading(false);
    };
    fetchData();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-orange-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      <div className="p-4">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => router.back()} className="text-white hover:text-orange-400">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-bold text-white">My Investments</h1>
          <button
            onClick={() => router.push("/mutual-funds")}
            className="ml-auto w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: "var(--gradient-btn)" }}
          >
            <Plus size={16} className="text-white" />
          </button>
        </div>

        {/* Portfolio Summary */}
        {summary && summary.count > 0 && (
          <div className="glass-card rounded-2xl p-5 mb-5">
            <div className="flex items-center gap-2 mb-3">
              <PieChart size={18} className="text-violet-400" />
              <p className="text-gray-400 text-sm">Portfolio Summary</p>
            </div>
            <p className="text-2xl font-bold text-white">
              ₹{summary.totalCurrentValue.toLocaleString("en-IN")}
            </p>
            <div className="flex items-center gap-2 mt-1">
              {summary.totalReturns >= 0
                ? <TrendingUp size={14} className="text-emerald-400" />
                : <TrendingDown size={14} className="text-red-400" />}
              <span className={`text-sm font-medium ${summary.totalReturns >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                {summary.totalReturns >= 0 ? "+" : ""}₹{summary.totalReturns.toLocaleString("en-IN")} ({summary.totalReturnPct.toFixed(2)}%)
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4 pt-3 border-t border-white/10">
              <div>
                <p className="text-gray-500 text-xs">Invested</p>
                <p className="text-white text-sm font-medium">₹{summary.totalInvested.toLocaleString("en-IN")}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs">Active Funds</p>
                <p className="text-white text-sm font-medium">{summary.count}</p>
              </div>
            </div>
          </div>
        )}

        {/* Investment List */}
        {investments.length === 0 ? (
          <div className="glass-card rounded-xl p-8 text-center">
            <PieChart size={40} className="mx-auto text-gray-600 mb-3" />
            <p className="text-gray-400">No investments yet</p>
            <button onClick={() => router.push("/mutual-funds")} className="btn-primary mt-4 text-sm">
              Start Investing
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {investments.map((inv) => (
              <div key={inv.id} className="glass-card rounded-xl p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-white font-medium text-sm">{inv.fundName}</p>
                    <p className="text-gray-400 text-xs mt-0.5">{inv.fundHouse}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-gray-300">{inv.category}</span>
                      {inv.sipEnabled && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300">SIP</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-semibold text-sm">₹{inv.currentValue.toLocaleString("en-IN")}</p>
                    <div className="flex items-center justify-end gap-1 mt-0.5">
                      {inv.returns >= 0
                        ? <TrendingUp size={10} className="text-emerald-400" />
                        : <TrendingDown size={10} className="text-red-400" />}
                      <span className={`text-xs ${inv.returns >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                        {inv.returns >= 0 ? "+" : ""}{inv.returnPct.toFixed(2)}%
                      </span>
                    </div>
                    <p className="text-gray-500 text-[10px] mt-1">{inv.units.toFixed(2)} units</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/5">
                  <span className="text-gray-500 text-xs">Invested: ₹{inv.invested.toLocaleString("en-IN")}</span>
                  <span className={`text-xs font-medium ${inv.returns >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {inv.returns >= 0 ? "+" : ""}₹{inv.returns.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <BottomNav active="home" />
    </div>
  );
}
