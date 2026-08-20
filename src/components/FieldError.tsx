"use client";

import { AlertCircle } from "lucide-react";

interface FieldErrorProps {
  message?: string;
}

export default function FieldError({ message }: FieldErrorProps) {
  if (!message) return null;

  return (
    <div className="relative mt-2 animate-fade-in">
      {/* Arrow pointer */}
      <div
        className="absolute -top-1.5 left-4 w-3 h-3 rotate-45"
        style={{ background: "var(--error-bg)", borderLeft: "1px solid var(--error-border)", borderTop: "1px solid var(--error-border)" }}
      />
      {/* Comment box */}
      <div
        className="relative rounded-lg px-3 py-2 text-xs font-medium flex items-center gap-2"
        style={{ background: "var(--error-bg)", border: "1px solid var(--error-border)", color: "var(--error-text)" }}
      >
        <AlertCircle size={14} className="shrink-0" />
        <span>{message}</span>
      </div>
    </div>
  );
}
