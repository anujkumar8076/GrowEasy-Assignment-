"use client";

import { useState } from "react";
import type { ImportResponse, CRMRecord } from "@/types";
import { StatusBadge } from "./StatusBadge";

interface ResultsStepProps {
  result: ImportResponse;
  onReset: () => void;
}

const CRM_FIELDS: { key: keyof CRMRecord; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "country_code", label: "CC" },
  { key: "mobile_without_country_code", label: "Mobile" },
  { key: "company", label: "Company" },
  { key: "city", label: "City" },
  { key: "state", label: "State" },
  { key: "country", label: "Country" },
  { key: "crm_status", label: "Status" },
  { key: "lead_owner", label: "Owner" },
  { key: "data_source", label: "Source" },
  { key: "created_at", label: "Date" },
  { key: "crm_note", label: "Notes" },
  { key: "possession_time", label: "Possession" },
  { key: "description", label: "Description" },
];

function downloadJSON(data: object, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function RecordTable({ records }: { records: CRMRecord[] }) {
  if (!records.length) {
    return (
      <div className="flex items-center justify-center py-12 text-slate-600 text-sm">
        No records in this category.
      </div>
    );
  }

  return (
    <div className="overflow-auto rounded-xl border border-[#2a2850]" style={{ maxHeight: "440px" }}>
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr>
            <th className="table-head border-b border-[#2a2850]">#</th>
            {CRM_FIELDS.map((f) => (
              <th key={f.key} className="table-head border-b border-[#2a2850]">
                {f.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={record._row_index} className="hover:bg-[#1e1d38]/60 transition-colors">
              <td className="table-cell text-slate-600 font-mono text-xs">{record._row_index + 1}</td>
              {CRM_FIELDS.map((f) => {
                const val = record[f.key];
                if (f.key === "crm_status") {
                  return (
                    <td key={f.key} className="table-cell">
                      <StatusBadge status={val as string | null} />
                    </td>
                  );
                }
                return (
                  <td key={f.key} className="table-cell">
                    {val ? (
                      <span
                        className="block max-w-[180px] truncate"
                        title={String(val)}
                      >
                        {String(val)}
                      </span>
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ResultsStep({ result, onReset }: ResultsStepProps) {
  const [activeTab, setActiveTab] = useState<"imported" | "skipped">("imported");

  const successRate = result.total_input > 0
    ? Math.round((result.total_imported / result.total_input) * 100)
    : 0;

  return (
    <div className="flex flex-col gap-6 animate-slide-up w-full">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Import Complete</h2>
          <p className="text-slate-400 text-sm mt-1">
            AI successfully processed your CSV and extracted CRM records.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => downloadJSON(result.records, "crm-records.json")}
            className="btn-ghost"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Export JSON
          </button>
          <button onClick={onReset} className="btn-primary">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Import Another
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-bold text-slate-100">{result.total_input}</div>
          <div className="text-xs text-slate-500 mt-0.5">Total Input</div>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-bold text-emerald-400">{result.total_imported}</div>
          <div className="text-xs text-slate-500 mt-0.5">Imported</div>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-bold text-red-400">{result.total_skipped}</div>
          <div className="text-xs text-slate-500 mt-0.5">Skipped</div>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-bold text-brand-400">{successRate}%</div>
          <div className="text-xs text-slate-500 mt-0.5">Success Rate</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="glass-card p-4 overflow-hidden">
        <div className="flex items-center gap-1 mb-4 bg-[#0f0e17]/60 rounded-xl p-1 w-fit">
          <button
            onClick={() => setActiveTab("imported")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === "imported"
                ? "bg-brand-600 text-white shadow-lg shadow-brand-900/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Imported ({result.total_imported})
          </button>
          <button
            onClick={() => setActiveTab("skipped")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === "skipped"
                ? "bg-red-600/80 text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Skipped ({result.total_skipped})
          </button>
        </div>

        {activeTab === "imported" ? (
          <RecordTable records={result.records} />
        ) : (
          <div className="flex flex-col gap-3">
            {result.skipped_records.length === 0 ? (
              <div className="text-center py-12 text-slate-600 text-sm">
                No records were skipped.
              </div>
            ) : (
              <>
                <div className="flex items-start gap-2 px-3 py-2 bg-red-500/5 border border-red-500/20 rounded-lg text-xs text-red-400">
                  <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Records are skipped when they have neither a valid email address nor a mobile number.
                </div>
                <div className="overflow-auto rounded-xl border border-[#2a2850]" style={{ maxHeight: "360px" }}>
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr>
                        <th className="table-head border-b border-[#2a2850]">Row #</th>
                        <th className="table-head border-b border-[#2a2850]">Reason</th>
                        <th className="table-head border-b border-[#2a2850]">Name</th>
                        <th className="table-head border-b border-[#2a2850]">Raw Data</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.skipped_records.map((r) => (
                        <tr key={r._row_index} className="hover:bg-[#1e1d38]/60">
                          <td className="table-cell text-slate-600 font-mono text-xs">{r._row_index + 1}</td>
                          <td className="table-cell text-red-400 text-xs">{r._skip_reason || "No email or mobile"}</td>
                          <td className="table-cell">{r.name || <span className="text-slate-600">—</span>}</td>
                          <td className="table-cell text-slate-600 text-xs">
                            <span className="max-w-[200px] block truncate">{JSON.stringify(r)}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
