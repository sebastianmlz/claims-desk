import { History, ArrowRight } from "lucide-react";
import { ClaimStatusHistoryItem } from "@/types/claim";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDateTime } from "@/lib/utils";

interface TrackingTimelineProps {
  histories: ClaimStatusHistoryItem[];
}

export function TrackingTimeline({ histories }: TrackingTimelineProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs">
      <h2 className="text-base font-bold text-slate-900 mb-6 flex items-center gap-2">
        <History className="w-5 h-5 text-violet-700" />
        Historial de Transiciones y Resoluciones
      </h2>

      {histories && histories.length > 0 ? (
        <div className="relative pl-6 border-l-2 border-slate-200 space-y-6">
          {histories.map((item, idx) => (
            <div key={idx} className="relative group">
              <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-white border-2 border-violet-600 group-last:border-emerald-600" />

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={item.fromStatus} />
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    <StatusBadge status={item.toStatus} />
                  </div>
                  <span className="text-xs text-slate-500 font-medium">
                    {formatDateTime(item.changedAt)}
                  </span>
                </div>
                <p className="text-sm text-slate-700 mt-1">
                  {item.comment || "Sin comentarios adicionales registrados."}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500 italic">
          Aún no se registran transiciones de estado para este caso.
        </p>
      )}
    </div>
  );
}
