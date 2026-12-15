import { CheckCircle2, Clock3, XCircle } from "lucide-react";
import { statusStyles, type CandidateStatus } from "../../app/types/interview";

export function StatusBadge({ status }: { status: CandidateStatus }) {
  const Icon = status === "COMPLETED" ? CheckCircle2 : status === "CANCELLED" ? XCircle : Clock3;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[10px] font-bold tracking-widest ${statusStyles[status]}`}
    >
      <Icon className="h-3 w-3" />
      {status}
    </span>
  );
}
