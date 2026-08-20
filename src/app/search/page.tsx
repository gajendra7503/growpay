"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import { Search as SearchIcon, Smartphone, Zap, Globe, TrendingUp, Shield, Coins, Plane, CreditCard, ArrowRight } from "lucide-react";

const allActions = [
  { icon: Smartphone, label: "Mobile Recharge", href: "/pay-bills?category=MOBILE", category: "bills" },
  { icon: Zap, label: "Electricity Bill", href: "/pay-bills?category=ELECTRICITY", category: "bills" },
  { icon: Globe, label: "Internet Bill", href: "/pay-bills?category=INTERNET", category: "bills" },
  { icon: TrendingUp, label: "Mutual Funds", href: "/mutual-funds", category: "invest" },
  { icon: Shield, label: "Insurance", href: "/insurance", category: "invest" },
  { icon: Coins, label: "Buy Gold", href: "/gold", category: "invest" },
  { icon: Plane, label: "Book Flight", href: "/travel", category: "travel" },
  { icon: CreditCard, label: "Loans", href: "/loans", category: "loans" },
];

export default function SearchPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const filtered = query
    ? allActions.filter((a) => a.label.toLowerCase().includes(query.toLowerCase()))
    : allActions;

  return (
    <div className="min-h-screen pb-20">
      <div className="p-4">
        <h1 className="text-xl font-bold text-white mb-4">Search</h1>

        {/* Search Input */}
        <div className="relative mb-6">
          <SearchIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search for bills, funds, travel..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="!pl-11"
          />
        </div>

        {/* Results */}
        <div className="space-y-2">
          {filtered.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                onClick={() => router.push(action.href)}
                className="glass-card rounded-xl p-4 w-full flex items-center justify-between hover:border-orange-500/20 transition"
              >
                <div className="flex items-center gap-3">
                  <Icon size={20} className="text-orange-400" strokeWidth={1.8} />
                  <span className="text-white text-sm">{action.label}</span>
                </div>
                <ArrowRight size={14} className="text-gray-500" />
              </button>
            );
          })}
          {filtered.length === 0 && (
            <div className="text-center py-10">
              <p className="text-gray-400">No results for "{query}"</p>
            </div>
          )}
        </div>
      </div>
      <BottomNav active="search" />
    </div>
  );
}
