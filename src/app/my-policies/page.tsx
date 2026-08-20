"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import { ArrowLeft, Shield, Car, Bike, HeartPulse, Plus, CheckCircle2 } from "lucide-react";

interface Policy {
  id: string;
  policyNumber: string;
  planName: string;
  category: string;
  provider: string;
  coverAmount: number;
  premiumPaid: number;
  paymentMode: string;
  startDate: string;
  endDate: string;
  status: string;
  features: string[];
}

interface Summary {
  totalPolicies: number;
  activePolicies: number;
  totalCover: number;
  totalPremiumPaid: number;
}

const categoryIcons: Record<string, typeof Shield> = {
  CAR: Car,
  BIKE: Bike,
  HEALTH: HeartPulse,
  LIFE: Shield,
};

export default function MyPoliciesPage() {
  const router = useRouter();
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch("/api/insurance/my-policies");
      if (!res.ok) { router.push("/login"); return; }
      const data = await res.json();
      if (data.success) {
        setPolicies(data.data.policies);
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
          <h1 className="text-xl font-bold text-white">My Policies</h1>
          <button
            onClick={() => router.push("/insurance")}
            className="ml-auto w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: "var(--gradient-btn)" }}
          >
            <Plus size={16} className="text-white" />
          </button>
        </div>

        {/* Summary */}
        {summary && summary.totalPolicies > 0 && (
          <div className="glass-card rounded-2xl p-5 mb-5">
            <div className="flex items-center gap-2 mb-3">
              <Shield size={18} className="text-violet-400" />
              <p className="text-gray-400 text-sm">Coverage Summary</p>
            </div>
            <p className="text-2xl font-bold text-white">
              ₹{(summary.totalCover / 100000).toFixed(1)}L
            </p>
            <p className="text-gray-400 text-xs mt-0.5">Total Active Cover</p>
            <div className="grid grid-cols-3 gap-3 mt-4 pt-3 border-t border-white/10">
              <div>
                <p className="text-gray-500 text-xs">Active</p>
                <p className="text-white text-sm font-medium">{summary.activePolicies}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs">Total</p>
                <p className="text-white text-sm font-medium">{summary.totalPolicies}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs">Premium Paid</p>
                <p className="text-white text-sm font-medium">₹{summary.totalPremiumPaid.toLocaleString("en-IN")}</p>
              </div>
            </div>
          </div>
        )}

        {/* Policy List */}
        {policies.length === 0 ? (
          <div className="glass-card rounded-xl p-8 text-center">
            <Shield size={40} className="mx-auto text-gray-600 mb-3" />
            <p className="text-gray-400">No policies yet</p>
            <button onClick={() => router.push("/insurance")} className="btn-primary mt-4 text-sm">
              Explore Plans
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {policies.map((pol) => {
              const Icon = categoryIcons[pol.category] || Shield;
              const isActive = pol.status === "ACTIVE";
              return (
                <div key={pol.id} className="glass-card rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${isActive ? "bg-emerald-500/15" : "bg-gray-500/15"}`}>
                      <Icon size={20} className={isActive ? "text-emerald-400" : "text-gray-500"} strokeWidth={1.8} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-white font-medium text-sm">{pol.planName}</p>
                          <p className="text-gray-400 text-xs mt-0.5">{pol.provider}</p>
                        </div>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${isActive ? "bg-emerald-500/20 text-emerald-400" : "bg-gray-500/20 text-gray-400"}`}>
                          {pol.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-xs text-violet-300">Cover ₹{(pol.coverAmount / 100000).toFixed(0)}L</span>
                        <span className="text-xs text-gray-400">{pol.paymentMode}</span>
                      </div>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                        <span className="text-gray-500 text-[10px]">
                          {new Date(pol.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} —{" "}
                          {new Date(pol.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                        <span className="text-gray-400 text-[10px]">{pol.policyNumber}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <BottomNav active="home" />
    </div>
  );
}
