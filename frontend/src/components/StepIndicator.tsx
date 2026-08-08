import clsx from "clsx";
import type { AppStep } from "@/types";

const STEPS: { id: AppStep; label: string }[] = [
  { id: "upload", label: "Upload" },
  { id: "preview", label: "Preview" },
  { id: "importing", label: "Processing" },
  { id: "results", label: "Results" },
];

const STEP_ORDER: AppStep[] = ["upload", "preview", "importing", "results"];

export function StepIndicator({ current }: { current: AppStep }) {
  const currentIdx = STEP_ORDER.indexOf(current);

  return (
    <div className="flex items-center gap-0">
      {STEPS.map((step, idx) => {
        const isDone = idx < currentIdx;
        const isActive = idx === currentIdx;

        return (
          <div key={step.id} className="flex items-center">
            <div className="flex flex-col items-center gap-1">
              <div
                className={clsx(
                  "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300",
                  isDone
                    ? "bg-brand-600 text-white"
                    : isActive
                    ? "bg-brand-500/20 border-2 border-brand-500 text-brand-400"
                    : "bg-[#2a2850]/60 text-slate-600 border-2 border-transparent"
                )}
              >
                {isDone ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  idx + 1
                )}
              </div>
              <span
                className={clsx(
                  "text-xs font-medium transition-colors",
                  isActive ? "text-brand-400" : isDone ? "text-slate-400" : "text-slate-600"
                )}
              >
                {step.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div
                className={clsx(
                  "h-px w-10 md:w-16 mx-1 mb-4 transition-all duration-500",
                  idx < currentIdx ? "bg-brand-600" : "bg-[#2a2850]"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
