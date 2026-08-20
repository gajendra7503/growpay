"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import ProfileAlert from "@/components/ProfileAlert";
import ThemeToggle from "@/components/ThemeToggle";
import {
  Smartphone, Zap, Globe, Tv, Droplets, SendHorizontal,
  User, Wallet, ArrowUpRight, ArrowDownLeft, Gift, TrendingUp, ShieldCheck,
  Landmark, CreditCard, CircleDollarSign, Coins,
  Plane, Bus, Train, Hotel, Car, Bike, HeartPulse, Shield,
  QrCode, ChevronRight, Sparkles, BadgePercent, Tag,
} from "lucide-react";

interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  upiId: string;
  balance: number;
  isVerified: boolean;
  profileCompletion: { percentage: number; missing: string[] };
}

interface Transaction {
  id: string;
  amount: number;
  type: string;
  description: string;
  counterparty: string;
  isDebit: boolean;
  createdAt: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [bannerIdx, setBannerIdx] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, txRes] = await Promise.all([
          fetch("/api/profile"),
          fetch("/api/payments/history?limit=5"),
        ]);
        if (!profileRes.ok) { router.push("/login"); return; }
        const profileData = await profileRes.json();
        const txData = await txRes.json();
        if (profileData.success) setUser(profileData.data);
        if (txData.success) setTransactions(txData.data.transactions);
      } catch { router.push("/login"); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [router]);

  // Auto-rotate banner
  useEffect(() => {
    const timer = setInterval(() => setBannerIdx((i) => (i + 1) % 3), 4000);
    return () => clearInterval(timer);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-orange-400 text-lg">Loading...</div>
      </div>
    );
  }
  if (!user) return null;

  const banners = [
    { text: "Save 10% on Travel Bookings*", sub: "Book flights, trains & hotels", color: "from-violet-600 to-purple-800", href: "/travel" },
    { text: "Get loan up to ₹10 Lakh", sub: "Instant approval, low interest", color: "from-orange-600 to-red-700", href: "/loans" },
    { text: "Health Plans start ₹314/mo*", sub: "Protect your family today", color: "from-emerald-600 to-teal-800", href: "/insurance?category=HEALTH" },
  ];

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <div className="gradient-primary p-5 pb-6 rounded-b-3xl">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <button onClick={() => router.push("/profile")}
              className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold text-white">
              {user.name ? user.name.charAt(0).toUpperCase() : "G"}
            </button>
            <div>
              <p className="text-white/70 text-xs">Good {getGreeting()}</p>
              <p className="text-white font-semibold text-sm">{user.name || "User"}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button onClick={() => router.push("/profile")} className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
              <QrCode size={16} className="text-white" />
            </button>
          </div>
        </div>

        {/* Banner Carousel */}
        <div className={`rounded-2xl p-4 bg-gradient-to-r ${banners[bannerIdx].color} transition-all duration-500`}>
          <p className="text-white font-bold text-lg">{banners[bannerIdx].text}</p>
          <p className="text-white/80 text-xs mt-1">{banners[bannerIdx].sub}</p>
          <button onClick={() => router.push(banners[bannerIdx].href)} className="mt-3 px-4 py-1.5 rounded-full bg-white text-gray-900 text-xs font-semibold">
            Apply Now
          </button>
          <div className="flex gap-1.5 mt-3">
            {banners.map((_, i) => (
              <div key={i} className={`h-1.5 rounded-full transition-all ${i === bannerIdx ? "w-5 bg-white" : "w-1.5 bg-white/40"}`} />
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 mt-5 space-y-6">
        {/* Profile Alert */}
        {user.profileCompletion.percentage < 100 && (
          <ProfileAlert percentage={user.profileCompletion.percentage} missing={user.profileCompletion.missing} />
        )}

        {/* Money Transfers */}
        <Section title="Money Transfers" trailing={<span className="text-emerald-400 text-xs flex items-center gap-1"><Gift size={12} /> Refer → ₹200</span>}>
          <div className="grid grid-cols-4 gap-3">
            <IconBtn icon={Smartphone} label="To Mobile" onClick={() => router.push("/send-money")} />
            <IconBtn icon={Landmark} label="To Bank" onClick={() => router.push("/send-money")} />
            <IconBtn icon={Wallet} label="Check Balance" onClick={() => router.push("/check-balance")} badge />
            <IconBtn icon={SendHorizontal} label="Send Money" onClick={() => router.push("/send-money")} />
          </div>
        </Section>

        {/* Recharge & Bills */}
        <Section title="Recharge & Bills" trailing={<MoreBtn onClick={() => router.push("/pay-bills")} />}>
          <div className="grid grid-cols-4 gap-3">
            <IconBtn icon={Smartphone} label="Mobile Recharge" onClick={() => router.push("/pay-bills?category=MOBILE")} color="text-emerald-400" />
            <IconBtn icon={Zap} label="Electricity Bill" onClick={() => router.push("/pay-bills?category=ELECTRICITY")} color="text-yellow-400" />
            <IconBtn icon={Globe} label="Internet" onClick={() => router.push("/pay-bills?category=INTERNET")} color="text-blue-400" />
            <IconBtn icon={CreditCard} label="Loan Repayment" onClick={() => router.push("/loans")} color="text-violet-400" />
          </div>
        </Section>

        {/* Promo    */}
        <PromoStrip text="Get Jio SIM home delivered" onClick={() => router.push("/pay-bills?category=MOBILE")} />

        {/* Loans */}
        <Section title="Loans" trailing={<MoreBtn onClick={() => router.push("/loans")} />}>
          <div className="grid grid-cols-4 gap-3">
            <IconBtn icon={User} label="Personal Loan" onClick={() => router.push("/loans")} color="text-orange-400" />
            <IconBtn icon={TrendingUp} label="Mutual Fund Loan" onClick={() => router.push("/loans")} color="text-emerald-400" />
            <IconBtn icon={Coins} label="Gold Loan" onClick={() => router.push("/loans")} color="text-amber-400" />
            <IconBtn icon={CreditCard} label="Credit Score" onClick={() => router.push("/loans")} color="text-violet-400" />
          </div>
          <PromoStrip text="Get loan of up to ₹10 Lakh" onClick={() => router.push("/loans")} />
        </Section>

        {/* Gold, Silver & Platinum */}
        <Section title="Gold, Silver & Platinum" trailing={<MoreBtn onClick={() => router.push("/gold")} />}>
          <div className="grid grid-cols-4 gap-3">
            <IconBtn icon={CircleDollarSign} label="Daily Gold ₹10" onClick={() => router.push("/gold")} color="text-amber-400" />
            <IconBtn icon={Coins} label="Buy Gold" onClick={() => router.push("/gold")} color="text-yellow-400" />
            <IconBtn icon={CircleDollarSign} label="Daily Silver ₹10" onClick={() => router.push("/gold")} color="text-gray-300" />
            <IconBtn icon={Sparkles} label="Daily Platinum" onClick={() => router.push("/gold")} color="text-blue-300" />
          </div>
        </Section>

        {/* Insurance */}
        <Section title="Insurance" trailing={<MoreBtn onClick={() => router.push("/insurance")} />}>
          <div className="grid grid-cols-4 gap-3">
            <IconBtn icon={Bike} label="Bike" onClick={() => router.push("/insurance?category=BIKE")} color="text-orange-400" />
            <IconBtn icon={Car} label="Car" onClick={() => router.push("/insurance?category=CAR")} color="text-blue-400" />
            <IconBtn icon={HeartPulse} label="Health" onClick={() => router.push("/insurance?category=HEALTH")} color="text-red-400" />
            <IconBtn icon={Shield} label="Life" onClick={() => router.push("/insurance?category=LIFE")} color="text-emerald-400" />
          </div>
        </Section>

        {/* Mutual Funds */}
        <Section title="Mutual Funds" trailing={<MoreBtn onClick={() => router.push("/mutual-funds")} />}>
          <div className="grid grid-cols-4 gap-3">
            <IconBtn icon={TrendingUp} label="Best SIP" onClick={() => router.push("/mutual-funds?category=EQUITY")} color="text-emerald-400" />
            <IconBtn icon={ArrowUpRight} label="High Growth" onClick={() => router.push("/mutual-funds?category=EQUITY")} color="text-orange-400" />
            <IconBtn icon={Coins} label="Daily SIP ₹10" onClick={() => router.push("/mutual-funds?category=INDEX")} color="text-violet-400" />
            <IconBtn icon={Wallet} label="My Portfolio" onClick={() => router.push("/my-investments")} color="text-blue-400" />
          </div>
        </Section>

        {/* Travel & Transit */}
        <Section title="Travel & Transit" trailing={<MoreBtn onClick={() => router.push("/travel")} />}>
          <div className="grid grid-cols-4 gap-3">
            <IconBtn icon={Plane} label="Flight" onClick={() => router.push("/travel")} color="text-blue-400" />
            <IconBtn icon={Bus} label="Bus" onClick={() => router.push("/travel")} color="text-red-400" />
            <IconBtn icon={Train} label="Train" onClick={() => router.push("/travel")} color="text-emerald-400" />
            <IconBtn icon={Hotel} label="Hotel" onClick={() => router.push("/travel")} color="text-amber-400" />
          </div>
          <PromoStrip text="Save up to 30% on Hotels" onClick={() => router.push("/travel")} />
        </Section>

        {/* Offers & Rewards */}
        <Section title="Offers & Rewards" trailing={<MoreBtn onClick={() => router.push("/offers")} />}>
          <div className="grid grid-cols-4 gap-3">
            <IconBtn icon={Gift} label="Offer Zone" onClick={() => router.push("/offers")} color="text-violet-400" />
            <IconBtn icon={Tag} label="Brand Vouchers" onClick={() => router.push("/offers")} color="text-orange-400" />
            <IconBtn icon={BadgePercent} label="Cashback" onClick={() => router.push("/offers")} color="text-emerald-400" />
            <IconBtn icon={Sparkles} label="Rewards" onClick={() => router.push("/offers")} color="text-amber-400" />
          </div>
        </Section>

        {/* Recent Activity */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
            <button onClick={() => router.push("/transactions")} className="text-orange-400 text-sm hover:underline">View All</button>
          </div>
          {transactions.length === 0 ? (
            <div className="glass-card rounded-xl p-6 text-center">
              <p className="text-gray-400 text-sm">No transactions yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {transactions.slice(0, 4).map((tx) => (
                <div key={tx.id} className="glass-card rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center ${tx.isDebit ? "bg-orange-500/20" : "bg-emerald-500/20"}`}>
                      {tx.isDebit ? <ArrowUpRight size={16} className="text-orange-400" /> : <ArrowDownLeft size={16} className="text-emerald-400" />}
                    </div>
                    <div>
                      <p className="text-white text-xs font-medium">{tx.counterparty}</p>
                      <p className="text-gray-500 text-[10px]">{tx.description}</p>
                    </div>
                  </div>
                  <p className={`font-semibold text-sm ${tx.isDebit ? "text-orange-400" : "text-emerald-400"}`}>
                    {tx.isDebit ? "-" : "+"}₹{tx.amount.toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <BottomNav active="home" />
    </div>
  );
}

// --- Helper Components ---

function Section({ title, trailing, children }: { title: string; trailing?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-white font-semibold">{title}</h2>
        {trailing}
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function IconBtn({ icon: Icon, label, onClick, color = "text-orange-400", badge }: {
  icon: typeof Smartphone; label: string; onClick: () => void; color?: string; badge?: boolean;
}) {
  return (
    <button onClick={onClick} className="glass-card rounded-xl p-3 flex flex-col items-center gap-2 hover:border-orange-500/20 transition relative">
      {badge && <span className="absolute -top-1 -right-1 text-[8px] px-1.5 py-0.5 rounded-full bg-emerald-500 text-white font-bold">Cashback</span>}
      <Icon size={22} className={color} strokeWidth={1.8} />
      <span className="text-[10px] text-gray-300 text-center leading-tight">{label}</span>
    </button>
  );
}

function MoreBtn({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="text-orange-400 text-xs flex items-center gap-0.5 hover:underline">
      More <ChevronRight size={12} />
    </button>
  );
}

function PromoStrip({ text, onClick }: { text: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full flex items-center justify-between glass-card rounded-xl px-4 py-3 mt-2 hover:border-orange-500/20 transition">
      <span className="text-gray-300 text-xs">{text}</span>
      <span className="text-orange-400 text-xs font-medium flex items-center gap-1">More <ChevronRight size={12} /></span>
    </button>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Morning";
  if (hour < 17) return "Afternoon";
  return "Evening";
}
