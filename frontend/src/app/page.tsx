"use client";

import { useState } from "react";
import type { AppStep, PreviewResponse, ImportResponse } from "@/types";
import { uploadCSVForPreview, importRows } from "@/lib/api";
import { StepIndicator } from "@/components/StepIndicator";
import { UploadStep } from "@/components/UploadStep";
import { PreviewStep } from "@/components/PreviewStep";
import { ImportingStep } from "@/components/ImportingStep";
import { ResultsStep } from "@/components/ResultsStep";

export default function Home() {
  const [step, setStep] = useState<AppStep>("upload");
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [result, setResult] = useState<ImportResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleUpload = async (file: File) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await uploadCSVForPreview(file);
      setPreview(data);
      setStep("preview");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!preview) return;
    setIsLoading(true);
    setError(null);
    setStep("importing");

    try {
      const data = await importRows(preview.all_rows);
      setResult(data);
      setStep("results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
      setStep("preview");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setStep("upload");
    setPreview(null);
    setResult(null);
    setError(null);
    setIsLoading(false);
  };

  return (
    <main className="min-h-screen flex flex-col">
      {/* Top nav */}
      <header className="border-b border-[#2a2850]/60 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
              </svg>
            </div>
            <span className="font-bold text-slate-100 tracking-tight">GrowEasy</span>
            <span className="text-slate-600 text-sm">/ CSV Importer</span>
          </div>
          <a
            href="https://groweasy.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
          >
            groweasy.ai ↗
          </a>
        </div>
      </header>

      {/* Step indicator */}
      {step !== "importing" && (
        <div className="border-b border-[#2a2850]/40 px-6 py-5">
          <div className="max-w-5xl mx-auto flex justify-center">
            <StepIndicator current={step} />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 px-4 md:px-6 py-10">
        <div className="max-w-5xl mx-auto">
          {/* Global error */}
          {error && (
            <div className="mb-6 flex items-center gap-3 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm animate-fade-in">
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z" />
              </svg>
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className="ml-auto text-red-400/60 hover:text-red-400"
              >
                ✕
              </button>
            </div>
          )}

          {step === "upload" && (
            <UploadStep onUpload={handleUpload} isLoading={isLoading} />
          )}

          {step === "preview" && preview && (
            <PreviewStep
              preview={preview}
              onConfirm={handleConfirmImport}
              onReset={handleReset}
              isLoading={isLoading}
            />
          )}

          {step === "importing" && preview && (
            <ImportingStep totalRows={preview.total_rows} />
          )}

          {step === "results" && result && (
            <ResultsStep result={result} onReset={handleReset} />
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-[#2a2850]/40 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between text-xs text-slate-600">
          <span>Built for GrowEasy · AI-Powered CRM Import</span>
          <span>Claude Haiku · Batch processing · Smart field mapping</span>
        </div>
      </footer>
    </main>
  );
}
