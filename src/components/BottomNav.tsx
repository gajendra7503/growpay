"use client";

import { useRouter } from "next/navigation";
import { Home, Search, Bell, History, User } from "lucide-react";

interface BottomNavProps {
  active: "home" | "search" | "alerts" | "transactions" | "profile";
}

export default function BottomNav({ active }: BottomNavProps) {
  const router = useRouter();

  const items = [
    { key: "home", icon: Home, label: "Home", href: "/dashboard" },
    { key: "search", icon: Search, label: "Search", href: "/search" },
    { key: "alerts", icon: Bell, label: "Alerts", href: "/alerts" },
    { key: "transactions", icon: History, label: "History", href: "/transactions" },
    { key: "profile", icon: User, label: "Profile", href: "/profile" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 backdrop-blur border-t" style={{ background: "var(--nav-bg)", borderColor: "var(--border-card)" }}>
      <div className="max-w-md mx-auto flex items-center justify-around py-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              onClick={() => router.push(item.href)}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition ${
                active === item.key
                  ? "text-orange-400"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <Icon size={20} strokeWidth={active === item.key ? 2.5 : 1.8} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
