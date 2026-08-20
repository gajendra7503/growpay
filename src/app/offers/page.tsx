"use client";

import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import { ArrowLeft, Gift, Tag, BadgePercent, Sparkles, ChevronRight, Copy } from "lucide-react";

const offers = [
  { id: "1", title: "Flat 20% off on First Recharge", code: "FIRST20", validTill: "31 Aug 2026", category: "Recharge", minAmount: 100, maxDiscount: 50 },
  { id: "2", title: "₹50 Cashback on Electricity Bill", code: "ELEC50", validTill: "15 Sep 2026", category: "Bills", minAmount: 500, maxDiscount: 50 },
  { id: "3", title: "5% Cashback on Gold Purchase", code: "GOLD5", validTill: "30 Sep 2026", category: "Gold", minAmount: 1000, maxDiscount: 200 },
  { id: "4", title: "Free Health Checkup on Insurance", code: "HEALTHFREE", validTill: "31 Dec 2026", category: "Insurance", minAmount: 0, maxDiscount: 0 },
  { id: "5", title: "₹100 off on Flight Booking", code: "FLY100", validTill: "30 Aug 2026", category: "Travel", minAmount: 2000, maxDiscount: 100 },
  { id: "6", title: "2x Rewards on Send Money", code: "SEND2X", validTill: "10 Sep 2026", category: "Payments", minAmount: 500, maxDiscount: 30 },
  { id: "7", title: "₹25 Cashback on DTH Recharge", code: "DTH25", validTill: "20 Aug 2026", category: "Recharge", minAmount: 300, maxDiscount: 25 },
  { id: "8", title: "10% off on SIP Investment", code: "SIP10", validTill: "31 Oct 2026", category: "Invest", minAmount: 500, maxDiscount: 100 },
];

const brandVouchers = [
  { id: "1", brand: "Amazon", discount: "₹200 off", minSpend: "Min ₹1000", price: 50 },
  { id: "2", brand: "Swiggy", discount: "₹100 off", minSpend: "Min ₹300", price: 25 },
  { id: "3", brand: "Myntra", discount: "₹500 off", minSpend: "Min ₹2000", price: 99 },
  { id: "4", brand: "Zomato", discount: "₹75 off", minSpend: "Min ₹250", price: 20 },
];

export default function OffersPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen pb-20">
      <div className="p-4">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => router.back()} className="text-white hover:text-orange-400"><ArrowLeft size={20} /></button>
          <h1 className="text-xl font-bold text-white">Offers & Rewards</h1>
        </div>

        {/* Reward Summary */}
        <div className="glass-card rounded-2xl p-5 mb-6" style={{ borderColor: "rgba(249,115,22,0.2)" }}>
          <div className="flex items-center gap-3">
            <Sparkles size={24} className="text-amber-400" />
            <div>
              <p className="text-white font-semibold">125 Reward Points</p>
              <p className="text-gray-400 text-xs">Earn more by paying bills & investing</p>
            </div>
          </div>
        </div>

        {/* Active Offers */}
        <h3 className="text-white font-semibold mb-3">Active Offers</h3>
        <div className="space-y-3 mb-6">
          {offers.map((offer) => (
            <div key={offer.id} className="glass-card rounded-xl p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-white text-sm font-medium">{offer.title}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300">{offer.category}</span>
                    <span className="text-gray-500 text-xs">Valid till {offer.validTill}</span>
                  </div>
                  {offer.minAmount > 0 && (
                    <p className="text-gray-500 text-xs mt-1">Min ₹{offer.minAmount} · Max ₹{offer.maxDiscount} off</p>
                  )}
                </div>
                <button onClick={() => { navigator.clipboard?.writeText(offer.code); alert(`Coupon code "${offer.code}" copied!`); }} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 border border-dashed border-orange-500/50 text-orange-400 text-xs font-mono">
                  {offer.code} <Copy size={10} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Brand Vouchers */}
        <h3 className="text-white font-semibold mb-3">Brand Vouchers</h3>
        <div className="grid grid-cols-2 gap-3">
          {brandVouchers.map((v) => (
            <div key={v.id} className="glass-card rounded-xl p-4 text-center">
              <div className="w-10 h-10 mx-auto rounded-full bg-white/10 flex items-center justify-center mb-2">
                <Tag size={18} className="text-orange-400" />
              </div>
              <p className="text-white text-sm font-semibold">{v.brand}</p>
              <p className="text-emerald-400 text-xs mt-0.5">{v.discount}</p>
              <p className="text-gray-500 text-[10px]">{v.minSpend}</p>
              <button onClick={() => alert(`${v.brand} voucher purchased for ₹${v.price}! ${v.discount} applied.`)} className="mt-2 w-full py-1.5 rounded-lg text-xs font-medium text-white" style={{ background: "var(--gradient-btn)" }}>
                Buy ₹{v.price}
              </button>
            </div>
          ))}
        </div>
      </div>
      <BottomNav active="home" />
    </div>
  );
}
