import { AlertTriangle, Calendar, Tag } from "lucide-react";
import { ClaimTrackingResponse } from "@/types/claim";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDateTime } from "@/lib/utils";

interface TrackingSummaryCardProps {
  tracking: ClaimTrackingResponse;
}

export function TrackingSummaryCard({ tracking }: TrackingSummaryCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-100">
        <div>
          <span className="text-xs text-slate-500 font-medium block">
            Folio del Reclamo
          </span>
          <span className="font-mono text-xl sm:text-2xl font-bold text-slate-900">
            {tracking.folio}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={tracking.status} className="text-sm px-3 py-1" />
          {tracking.isOverdue && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-300">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              Plazo SLA Vencido
            </span>
          )}
        </div>
      </div>

      {/* Metadatos y Plazos SLA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 text-sm">
        <div>
          <span className="text-xs text-slate-500 font-medium block">Reclamante</span>
          <span className="font-semibold text-slate-800">{tracking.fullName}</span>
        </div>
        <div>
          <span className="text-xs text-slate-500 font-medium block">
            Tipo de Requerimiento
          </span>
          <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-emerald-600" />
            {tracking.claimType}
          </span>
        </div>
        <div>
          <span className="text-xs text-slate-500 font-medium block">
            Fecha de Registro
          </span>
          <span className="font-medium text-slate-700">
            {formatDateTime(tracking.createdAt)}
          </span>
        </div>
        <div>
          <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-emerald-600" />
            Plazo Máximo Estimado (SLA 5 días)
          </span>
          <span className="font-bold text-emerald-700">
            {formatDateTime(tracking.dueDate)}
          </span>
        </div>
      </div>

      {/* Descripción */}
      <div className="pt-4 border-t border-slate-100">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
          Detalle del Caso
        </span>
        <p className="text-sm text-slate-700 whitespace-pre-line bg-slate-50 p-3.5 rounded-lg border border-slate-200">
          {tracking.description}
        </p>
      </div>
    </div>
  );
}
