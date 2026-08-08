"use client";

import { useEffect, useState } from "react";

const MESSAGES = [
  "Analyzing column structure...",
  "Mapping fields intelligently...",
  "Extracting contact information...",
  "Normalizing phone numbers...",
  "Assigning CRM status values...",
  "Validating extracted records...",
  "Almost done...",
];

export function ImportingStep({ totalRows }: { totalRows: number }) {
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIdx((i) => (i + 1) % MESSAGES.length);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center gap-8 py-16 animate-fade-in">
      {/* Animated orb */}
      <div className="relative w-24 h-24">
        <div className="absolute inset-0 rounded-full bg-brand-500/10 animate-ping" />
        <div className="absolute inset-2 rounded-full bg-brand-500/20 animate-pulse" />
        <div className="absolute inset-0 flex items-center justify-center">
          <svg className="w-10 h-10 text-brand-400 animate-spin-slow" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
          </svg>
        </div>
      </div>

      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-slate-100">AI is working</h2>
        <p className="text-slate-400 text-sm">
          Processing <span className="text-slate-200 font-semibold">{totalRows}</span> rows in batches of 20
        </p>
      </div>

      {/* Status message */}
      <div className="h-6 overflow-hidden">
        <p
          key={msgIdx}
          className="text-brand-400 text-sm font-medium animate-slide-up"
        >
          {MESSAGES[msgIdx]}
        </p>
      </div>

      {/* Info */}
      <div className="grid grid-cols-3 gap-3 text-center max-w-sm">
        {[
          { label: "Rows", value: totalRows },
          { label: "Batch size", value: 20 },
          { label: "Batches", value: Math.ceil(totalRows / 20) },
        ].map(({ label, value }) => (
          <div key={label} className="glass-card px-3 py-2">
            <div className="text-lg font-bold text-slate-100">{value}</div>
            <div className="text-xs text-slate-500">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
