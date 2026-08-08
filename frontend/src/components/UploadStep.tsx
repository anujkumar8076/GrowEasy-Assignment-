"use client";

import { useCallback, useState, useRef } from "react";
import clsx from "clsx";

interface UploadStepProps {
  onUpload: (file: File) => void;
  isLoading: boolean;
}

const ACCEPTED_TYPES = [".csv", "text/csv", "application/vnd.ms-excel"];

export function UploadStep({ onUpload, isLoading }: UploadStepProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateAndUpload = (file: File) => {
    setError(null);
    if (!file.name.endsWith(".csv") && !file.type.includes("csv")) {
      setError("Only CSV files are supported.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File must be under 10MB.");
      return;
    }
    onUpload(file);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) validateAndUpload(file);
    },
    [onUpload]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndUpload(file);
  };

  return (
    <div className="flex flex-col items-center gap-8 animate-slide-up">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-brand-500/10 border border-brand-500/20 rounded-full text-brand-400 text-xs font-medium mb-2">
          <span className="w-1.5 h-1.5 bg-brand-400 rounded-full animate-pulse" />
          AI-Powered Import
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-slate-100 tracking-tight">
          Upload your CSV
        </h1>
        <p className="text-slate-400 max-w-md text-sm leading-relaxed">
          Upload any CSV format — Facebook leads, Google Ads exports, real estate CRMs, or custom spreadsheets. Our AI maps everything automatically.
        </p>
      </div>

      {/* Drop Zone */}
      <div
        className={clsx(
          "relative w-full max-w-xl rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer",
          isDragging
            ? "border-brand-400 bg-brand-500/10 scale-[1.01]"
            : "border-[#2a2850] bg-[#16152b]/60 hover:border-brand-500/50 hover:bg-[#16152b]"
        )}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          className="hidden"
          onChange={handleFileChange}
        />

        <div className="flex flex-col items-center gap-4 p-12">
          {isLoading ? (
            <>
              <div className="w-14 h-14 rounded-2xl bg-brand-500/10 flex items-center justify-center">
                <svg className="w-6 h-6 text-brand-400 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              </div>
              <p className="text-slate-400 text-sm">Parsing your CSV...</p>
            </>
          ) : (
            <>
              <div className={clsx(
                "w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300",
                isDragging ? "bg-brand-500/20" : "bg-[#2a2850]/60"
              )}>
                <svg className={clsx("w-7 h-7 transition-colors", isDragging ? "text-brand-400" : "text-slate-400")} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
              </div>
              <div className="text-center space-y-1">
                <p className="text-slate-200 font-medium">
                  {isDragging ? "Drop it here" : "Drag & drop your CSV"}
                </p>
                <p className="text-slate-500 text-sm">or click to browse — up to 10MB</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <span className="px-2 py-0.5 bg-[#2a2850]/40 rounded">.csv</span>
                <span>Facebook · Google Ads · Excel · Any CRM export</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm animate-fade-in">
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z" />
          </svg>
          {error}
        </div>
      )}

      {/* Supported sources */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-2 w-full max-w-xl">
        {["Facebook Leads", "Google Ads", "Excel Sheet", "Real Estate CRM", "Sales Report", "Custom CSV"].map((src) => (
          <div key={src} className="flex items-center justify-center px-2 py-2 bg-[#16152b]/60 border border-[#2a2850] rounded-lg text-xs text-slate-500 text-center leading-tight">
            {src}
          </div>
        ))}
      </div>
    </div>
  );
}
