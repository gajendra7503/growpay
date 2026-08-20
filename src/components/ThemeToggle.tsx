"use client";

import { useTheme } from "@/context/ThemeContext";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="relative w-14 h-7 rounded-full transition-colors duration-300 focus:outline-none"
      style={{
        background: theme === "dark"
          ? "rgba(124, 58, 237, 0.2)"
          : "rgba(249, 115, 22, 0.15)",
        border: `1px solid ${theme === "dark" ? "rgba(124, 58, 237, 0.3)" : "rgba(249, 115, 22, 0.3)"}`,
      }}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
    >
      <div
        className={`absolute top-0.5 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${
          theme === "dark"
            ? "left-0.5"
            : "left-[calc(100%-26px)]"
        }`}
        style={{
          background: theme === "dark"
            ? "linear-gradient(135deg, #7C3AED, #4C1D95)"
            : "linear-gradient(135deg, #F97316, #EA580C)",
        }}
      >
        {theme === "dark" ? (
          <Moon size={12} className="text-white" />
        ) : (
          <Sun size={12} className="text-white" />
        )}
      </div>
    </button>
  );
}
