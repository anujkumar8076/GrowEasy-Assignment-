"use client";

import type { PreviewResponse } from "@/types";
import { DataTable } from "./DataTable";

interface PreviewStepProps {
  preview: PreviewResponse;
  onConfirm: () => void;
  onReset: () => void;
  isLoading: boolean;
}

export function PreviewStep({ preview, onConfirm, onReset, isLoading }: PreviewStepProps) {
  return (
    <div className="flex flex-col gap-6 animate-slide-up w-full">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <button onClick={onReset} className="btn-ghost text-xs py-1.5 px-2.5">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
              Change file
            </button>
          </div>
          <h2 className="text-2xl font-bold text-slate-100">Preview</h2>
          <p className="text-slate-400 text-sm mt-1">
            Showing <span className="text-slate-200 font-medium">{preview.preview_rows.length}</span> of{" "}
            <span className="text-slate-200 font-medium">{preview.total_rows}</span> rows from{" "}
            <span className="text-brand-400 font-medium font-mono text-xs">{preview.filename}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="glass-card px-4 py-2 text-center">
            <div className="text-xl font-bold text-slate-100">{preview.total_rows}</div>
            <div className="text-xs text-slate-500">Total rows</div>
          </div>
          <div className="glass-card px-4 py-2 text-center">
            <div className="text-xl font-bold text-slate-100">{preview.headers.length}</div>
            <div className="text-xs text-slate-500">Columns</div>
          </div>
        </div>
      </div>

      {/* Column names */}
      <div className="glass-card p-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Detected columns</p>
        <div className="flex flex-wrap gap-2">
          {preview.headers.map((h) => (
            <span
              key={h}
              className="px-2.5 py-1 bg-[#2a2850]/60 text-slate-300 text-xs rounded-lg font-mono"
            >
              {h}
            </span>
          ))}
        </div>
      </div>

      {/* Preview table */}
      <div className="glass-card p-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Raw data preview</p>
        <DataTable
          headers={preview.headers}
          rows={preview.preview_rows}
          maxHeight="360px"
        />
        {preview.total_rows > 100 && (
          <p className="text-xs text-slate-600 mt-2 text-right">
            Preview shows first 100 rows. All {preview.total_rows} rows will be imported.
          </p>
        )}
      </div>

      {/* AI info banner */}
      <div className="flex items-start gap-3 px-4 py-3 bg-brand-500/5 border border-brand-500/20 rounded-xl">
        <svg className="w-5 h-5 text-brand-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
        </svg>
        <div>
          <p className="text-slate-200 text-sm font-medium">AI will map these columns automatically</p>
          <p className="text-slate-500 text-xs mt-0.5">
            Claude will analyze your column names and extract the appropriate CRM fields — no manual mapping needed.
          </p>
        </div>
      </div>

      {/* Confirm */}
      <div className="flex justify-end">
        <button
          onClick={onConfirm}
          disabled={isLoading}
          className="btn-primary"
        >
          {isLoading ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Processing with AI...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Confirm & Import {preview.total_rows} rows
            </>
          )}
        </button>
      </div>
    </div>
  );
}
