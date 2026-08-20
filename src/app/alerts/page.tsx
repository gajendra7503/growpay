"use client";

import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import { Bell, ArrowDownLeft, CreditCard, Shield, TrendingUp, Gift } from "lucide-react";

const mockAlerts = [
  { id: "1", icon: ArrowDownLeft, color: "text-emerald-400", bg: "bg-emerald-500/20", title: "Money Received", sub: "₹1,200 from Priya Sharma", time: "2 hours ago" },
  { id: "2", icon: CreditCard, color: "text-orange-400", bg: "bg-orange-500/20", title: "Bill Payment Successful", sub: "Electricity bill ₹850 paid to Tata Power", time: "Yesterday" },
  { id: "3", icon: Shield, color: "text-violet-400", bg: "bg-violet-500/20", title: "Policy Renewed", sub: "Health Guard Plus renewed for 1 year", time: "3 days ago" },
  { id: "4", icon: TrendingUp, color: "text-emerald-400", bg: "bg-emerald-500/20", title: "SIP Executed", sub: "₹500 invested in Axis Bluechip Fund", time: "5 days ago" },
  { id: "5", icon: Gift, color: "text-amber-400", bg: "bg-amber-500/20", title: "Cashback Received", sub: "₹25 cashback on mobile recharge", time: "1 week ago" },
  { id: "6", icon: ArrowDownLeft, color: "text-emerald-400", bg: "bg-emerald-500/20", title: "Money Received", sub: "₹2,000 from Rahul Verma", time: "1 week ago" },
  { id: "7", icon: CreditCard, color: "text-orange-400", bg: "bg-orange-500/20", title: "Loan EMI Deducted", sub: "₹9,280 EMI for Personal Loan", time: "2 weeks ago" },
  { id: "8", icon: TrendingUp, color: "text-emerald-400", bg: "bg-emerald-500/20", title: "Gold Price Alert", sub: "24K Gold crossed ₹7,250/gram", time: "2 weeks ago" },
];

export default function AlertsPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen pb-20">
      <div className="p-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-white">Notifications</h1>
          <button className="text-orange-400 text-xs" onClick={() => alert("All notifications marked as read!")}>Mark all read</button>
        </div>

        <div className="space-y-2">
          {mockAlerts.map((alert) => {
            const Icon = alert.icon;
            return (
              <div key={alert.id} className="glass-card rounded-xl p-4 flex items-start gap-3">
                <div className={`w-9 h-9 rounded-full ${alert.bg} flex items-center justify-center shrink-0`}>
                  <Icon size={16} className={alert.color} />
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm font-medium">{alert.title}</p>
                  <p className="text-gray-400 text-xs mt-0.5">{alert.sub}</p>
                  <p className="text-gray-500 text-[10px] mt-1">{alert.time}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <BottomNav active="alerts" />
    </div>
  );
}
