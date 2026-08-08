import clsx from "clsx";

const STATUS_STYLES: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
  DID_NOT_CONNECT: "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20",
  BAD_LEAD: "bg-red-500/10 text-red-400 border border-red-500/20",
  SALE_DONE: "bg-brand-500/10 text-brand-400 border border-brand-500/20",
};

const STATUS_LABELS: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: "Follow Up",
  DID_NOT_CONNECT: "No Connect",
  BAD_LEAD: "Bad Lead",
  SALE_DONE: "Sale Done",
};

export function StatusBadge({ status }: { status: string | null }) {
  if (!status) return <span className="text-slate-600 text-xs">—</span>;

  return (
    <span
      className={clsx(
        "badge-status",
        STATUS_STYLES[status] || "bg-slate-500/10 text-slate-400 border border-slate-500/20"
      )}
    >
      {STATUS_LABELS[status] || status}
    </span>
  );
}
