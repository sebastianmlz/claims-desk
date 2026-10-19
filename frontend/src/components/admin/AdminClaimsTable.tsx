import {
  Clock,
  Loader2,
  Tag,
  AlertTriangle,
  CheckCircle2,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { AdminClaimListItem } from "@/types/claim";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDateTime } from "@/lib/utils";

interface AdminClaimsTableProps {
  claims: AdminClaimListItem[];
  isLoading: boolean;
  page: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
  onSelectClaim: (claim: AdminClaimListItem) => void;
}

export function AdminClaimsTable({
  claims,
  isLoading,
  page,
  totalPages,
  onPageChange,
  onSelectClaim,
}: AdminClaimsTableProps) {
  return (
    <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 shadow-xs overflow-hidden w-full">
      {isLoading ? (
        <div className="py-20 text-center text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-emerald-600" />
          <p className="text-sm">Cargando registros del sistema...</p>
        </div>
      ) : claims.length === 0 ? (
        <div className="py-16 text-center">
          <Clock className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">
            No hay reclamos que coincidan con el filtro
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Pruebe cambiando el filtro de estado o registrando un reclamo de prueba.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[700px]">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] sm:text-xs font-bold text-slate-600 uppercase tracking-wider">
                  <th className="px-3 py-3 sm:px-4 sm:py-3.5 lg:px-5">Folio</th>
                  <th className="px-3 py-3 sm:px-4 sm:py-3.5 lg:px-5">Cliente</th>
                  <th className="px-3 py-3 sm:px-4 sm:py-3.5 lg:px-5">Tipo</th>
                  <th className="px-3 py-3 sm:px-4 sm:py-3.5 lg:px-5">Estado</th>
                  <th className="px-3 py-3 sm:px-4 sm:py-3.5 lg:px-5">Fecha Ingreso</th>
                  <th className="px-3 py-3 sm:px-4 sm:py-3.5 lg:px-5">Vencimiento SLA</th>
                  <th className="px-3 py-3 sm:px-4 sm:py-3.5 lg:px-5 text-center">
                    Alerta SLA
                  </th>
                  <th className="px-3 py-3 sm:px-4 sm:py-3.5 lg:px-5 text-right">
                    Acción
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {claims.map((claim) => (
                  <tr
                    key={claim.id}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      claim.isOverdue ? "bg-rose-50/30" : ""
                    }`}
                  >
                    <td className="px-3 py-3 sm:px-4 sm:py-3.5 lg:px-5 font-mono font-bold text-violet-900 text-xs sm:text-sm whitespace-nowrap">
                      {claim.folio}
                    </td>
                    <td className="px-3 py-3 sm:px-4 sm:py-3.5 lg:px-5 whitespace-nowrap">
                      <div className="font-semibold text-slate-800 text-xs sm:text-sm">
                        {claim.fullName}
                      </div>
                      <div className="text-[11px] sm:text-xs text-slate-500 font-mono">
                        {claim.documentId} · {claim.email}
                      </div>
                    </td>
                    <td className="px-3 py-3 sm:px-4 sm:py-3.5 lg:px-5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                        <Tag className="w-3 h-3 text-slate-500" />
                        {claim.claimType}
                      </span>
                    </td>
                    <td className="px-3 py-3 sm:px-4 sm:py-3.5 lg:px-5 whitespace-nowrap">
                      <StatusBadge status={claim.status} />
                    </td>
                    <td className="px-3 py-3 sm:px-4 sm:py-3.5 lg:px-5 text-xs text-slate-600 whitespace-nowrap">
                      {formatDateTime(claim.createdAt)}
                    </td>
                    <td className="px-3 py-3 sm:px-4 sm:py-3.5 lg:px-5 text-xs font-medium text-slate-700 whitespace-nowrap">
                      {formatDateTime(claim.dueDate)}
                    </td>
                    <td className="px-3 py-3 sm:px-4 sm:py-3.5 lg:px-5 text-center whitespace-nowrap">
                      {claim.isOverdue ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                          <AlertTriangle className="w-3 h-3 text-rose-600" />
                          VENCIDO
                        </span>
                      ) : (
                        <span className="text-xs text-emerald-600 font-medium flex items-center justify-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Al día
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3 sm:px-4 sm:py-3.5 lg:px-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectClaim(claim)}
                        className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 sm:px-3 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-200 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Gestionar</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Paginación */}
          {totalPages > 1 && (
            <div className="px-3 sm:px-5 py-3 border-t border-slate-200 bg-slate-50/50 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Página <strong className="text-slate-800">{page}</strong> de{" "}
                <strong className="text-slate-800">{totalPages}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => onPageChange(Math.max(1, page - 1))}
                  className="p-1.5 rounded-md border border-slate-300 bg-white text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                  className="p-1.5 rounded-md border border-slate-300 bg-white text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
