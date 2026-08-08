"use client";

import clsx from "clsx";

interface DataTableProps {
  headers: string[];
  rows: Record<string, string | null>[];
  highlightEmpty?: boolean;
  maxHeight?: string;
}

export function DataTable({
  headers,
  rows,
  highlightEmpty = false,
  maxHeight = "420px",
}: DataTableProps) {
  if (!rows.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-500 gap-3">
        <svg className="w-10 h-10 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
        </svg>
        <p className="text-sm">No data to display</p>
      </div>
    );
  }

  return (
    <div
      className="overflow-auto rounded-xl border border-[#2a2850]"
      style={{ maxHeight }}
    >
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h} className="table-head border-b border-[#2a2850]">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIdx) => (
            <tr
              key={rowIdx}
              className="hover:bg-[#1e1d38]/60 transition-colors"
            >
              {headers.map((h) => {
                const val = row[h];
                const isEmpty = val === null || val === undefined || val === "";
                return (
                  <td
                    key={h}
                    className={clsx(
                      "table-cell",
                      highlightEmpty && isEmpty
                        ? "text-slate-600 italic"
                        : "text-slate-300"
                    )}
                  >
                    {isEmpty ? (
                      <span className="text-slate-600">—</span>
                    ) : (
                      <span className="max-w-xs block truncate" title={String(val)}>
                        {String(val)}
                      </span>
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
