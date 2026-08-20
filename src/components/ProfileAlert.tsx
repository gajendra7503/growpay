"use client";

import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";

interface ProfileAlertProps {
  percentage: number;
  missing: string[];
}

export default function ProfileAlert({ percentage, missing }: ProfileAlertProps) {
  const router = useRouter();

  return (
    <div className="bg-orange-900/15 border border-orange-500/30 rounded-2xl p-4 animate-fade-in">
      <div className="flex items-start gap-3">
        <AlertTriangle size={22} className="text-orange-400 mt-0.5 shrink-0" />
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <p className="text-orange-400 font-medium text-sm">Complete Your Profile</p>
            <span className="text-orange-400 font-bold text-sm">{percentage}%</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
            <div
              className="h-2 rounded-full transition-all duration-500"
              style={{ width: `${percentage}%`, background: "var(--gradient-btn)" }}
            ></div>
          </div>

          <p className="text-gray-400 text-xs mt-2">
            Missing: {missing.slice(0, 3).join(", ")}
            {missing.length > 3 && ` +${missing.length - 3} more`}
          </p>

          <button
            onClick={() => router.push("/profile")}
            className="mt-3 text-orange-400 text-xs font-medium hover:underline"
          >
            Complete Now →
          </button>
        </div>
      </div>
    </div>
  );
}
