"use client";

import { useState } from "react";
import {
  X,
  User,
  Phone,
  MessageSquare,
  History,
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { AdminClaimListItem, ClaimStatus, ClaimTrackingResponse } from "@/types/claim";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDateTime } from "@/lib/utils";
import { updateAdminClaimStatus, ApiError } from "@/services/claimsApi";

interface AdminClaimModalProps {
  claim: AdminClaimListItem;
  tracking: ClaimTrackingResponse | null;
  isLoadingDetail: boolean;
  detailError?: string | null;
  onRetryDetail?: () => void;
  accessToken: string;
  onClose: () => void;
  onStatusUpdated: (updatedClaim: AdminClaimListItem) => void;
}

export function AdminClaimModal({
  claim,
  tracking,
  isLoadingDetail,
  detailError,
  onRetryDetail,
  accessToken,
  onClose,
  onStatusUpdated,
}: AdminClaimModalProps) {
  // Inicializar estado objetivo sugerido
  const initialTarget: ClaimStatus =
    claim.status === "Recibido"
      ? "EnProceso"
      : claim.status === "EnProceso"
        ? "Resuelto"
        : "Resuelto";

  const [newStatus, setNewStatus] = useState<ClaimStatus>(initialTarget);
  const [statusComment, setStatusComment] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const isTerminalState = claim.status === "Resuelto" || claim.status === "Rechazado";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      (newStatus === "Resuelto" || newStatus === "Rechazado") &&
      !statusComment.trim()
    ) {
      setUpdateMessage({
        type: "error",
        text: "Para los estados 'Resuelto' o 'Rechazado', es obligatorio proporcionar un comentario explicativo de resolución.",
      });
      return;
    }

    if (newStatus === claim.status) {
      setUpdateMessage({
        type: "error",
        text: "El nuevo estado debe ser diferente al estado actual del reclamo.",
      });
      return;
    }

    setIsUpdating(true);
    setUpdateMessage(null);

    try {
      const response = await updateAdminClaimStatus(
        claim.folio,
        {
          status: newStatus,
          comment: statusComment.trim() || undefined,
        },
        accessToken
      );

      setStatusComment("");
      setUpdateMessage({
        type: "success",
        text: `Estado actualizado exitosamente a '${response.status}'.`,
      });

      onStatusUpdated({
        ...claim,
        status: response.status,
      });
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setUpdateMessage({
          type: "error",
          text: err.message || "Error al actualizar el estado.",
        });
      } else {
        setUpdateMessage({
          type: "error",
          text: "Ocurrió un error inesperado al procesar la transición.",
        });
      }
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Cabecera del Modal */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <span
              id="modal-title"
              className="font-mono text-lg font-bold text-violet-900"
            >
              {claim.folio}
            </span>
            <StatusBadge status={claim.status} />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de gestión"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido del Modal */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {isLoadingDetail ? (
            <div className="py-12 text-center text-slate-500">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-emerald-600" />
              <p className="text-sm">Cargando expediente...</p>
            </div>
          ) : (
            <>
              {/* Ficha del Reclamante y Requerimiento */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-sm">
                <div>
                  <span className="text-xs text-slate-500 font-medium block">
                    Reclamante
                  </span>
                  <span className="font-semibold text-slate-800">{claim.fullName}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 font-medium block">
                    Documento (CI / RUT)
                  </span>
                  <span className="font-semibold text-slate-800 font-mono">
                    {claim.documentId}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 font-medium block">
                    Correo de Contacto
                  </span>
                  <span className="font-semibold text-slate-800">{claim.email}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 font-medium block">
                    Teléfono
                  </span>
                  <span className="font-semibold text-slate-800 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {claim.phone || "No especificado"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 font-medium block">
                    Tipo de Reclamo
                  </span>
                  <span className="font-semibold text-slate-800">{claim.claimType}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 font-medium block">
                    Plazo SLA (5 días hábiles)
                  </span>
                  <span className="font-bold text-emerald-700">
                    {formatDateTime(claim.dueDate)}
                  </span>
                </div>
                {claim.assignedToUserName && (
                  <div className="sm:col-span-2 pt-2 border-t border-slate-200 flex items-center gap-1.5 text-xs text-slate-600">
                    <User className="w-3.5 h-3.5 text-emerald-600" />
                    <span>
                      Asignado a: <strong>{claim.assignedToUserName}</strong>
                    </span>
                  </div>
                )}
              </div>

              {/* Alerta de Error al Cargar Detalle e Historial */}
              {detailError && (
                <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-sm flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <XCircle className="w-5 h-5 shrink-0 text-rose-600" />
                    <div>
                      <p className="font-semibold text-rose-900">
                        Error al cargar el detalle del reclamo
                      </p>
                      <p className="text-xs text-rose-700">{detailError}</p>
                    </div>
                  </div>
                  {onRetryDetail && (
                    <button
                      type="button"
                      onClick={onRetryDetail}
                      className="px-3 py-1.5 bg-white border border-rose-300 rounded-lg text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer shrink-0"
                    >
                      Reintentar
                    </button>
                  )}
                </div>
              )}

              {/* Descripción del Reclamo */}
              <div>
                <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Detalle del Caso
                </h3>
                <p className="text-sm text-slate-700 bg-white p-4 rounded-xl border border-slate-200 whitespace-pre-line leading-relaxed">
                  {tracking?.description ||
                    (detailError
                      ? "No disponible debido a un error de conexión con el servidor."
                      : "Sin descripción proporcionada.")}
                </p>
              </div>

              {/* Formulario de Transición de Estado */}
              <div className="bg-emerald-50/50 border border-emerald-200 p-5 rounded-xl">
                <h3 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-emerald-700" />
                  Gestión Operativa del Estado
                </h3>
                <p className="text-xs text-slate-600 mb-4">
                  Actualice el estado del caso conforme a la matriz normativa del banco.
                </p>

                {updateMessage && (
                  <div
                    className={`p-3 rounded-lg text-xs font-semibold mb-4 flex items-center gap-2 ${
                      updateMessage.type === "success"
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                        : "bg-rose-100 text-rose-800 border border-rose-300"
                    }`}
                  >
                    {updateMessage.type === "success" ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                    <span>{updateMessage.text}</span>
                  </div>
                )}

                {isTerminalState ? (
                  <div className="p-3 bg-slate-100 border border-slate-300 rounded-lg text-xs text-slate-600">
                    Este reclamo se encuentra en estado terminal (
                    <strong>{claim.status}</strong>). Según la normativa bancaria, los
                    casos concluidos no admiten nuevas transiciones.
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="modal-new-status"
                          className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                        >
                          Nuevo Estado <span className="text-rose-500">*</span>
                        </label>
                        <select
                          id="modal-new-status"
                          value={newStatus}
                          onChange={(e) => setNewStatus(e.target.value as ClaimStatus)}
                          disabled={isUpdating}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-600 cursor-pointer"
                        >
                          {claim.status === "Recibido" && (
                            <>
                              <option value="EnProceso">En Proceso</option>
                              <option value="Rechazado">Rechazado</option>
                            </>
                          )}
                          {claim.status === "EnProceso" && (
                            <>
                              <option value="Resuelto">Resuelto</option>
                              <option value="Rechazado">Rechazado</option>
                            </>
                          )}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Estado Actual
                        </label>
                        <div className="pt-1">
                          <StatusBadge status={claim.status} />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="modal-status-comment"
                        className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                      >
                        Comentario de Transición / Resolución{" "}
                        {(newStatus === "Resuelto" || newStatus === "Rechazado") && (
                          <span className="text-rose-500 font-bold">
                            *(Obligatorio para resolución)
                          </span>
                        )}
                      </label>
                      <textarea
                        id="modal-status-comment"
                        rows={3}
                        value={statusComment}
                        onChange={(e) => setStatusComment(e.target.value)}
                        placeholder="Ingrese los motivos y fundamentos para el registro de auditoría institucional..."
                        disabled={isUpdating}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-600 resize-none"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={
                          isUpdating ||
                          ((newStatus === "Resuelto" || newStatus === "Rechazado") &&
                            !statusComment.trim())
                        }
                        className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-emerald-700 text-white font-semibold text-xs hover:bg-emerald-800 disabled:opacity-50 transition-colors shadow-xs cursor-pointer"
                      >
                        {isUpdating ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Guardando en auditoría...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Confirmar Cambio de Estado</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Historial de Auditoría */}
              <div>
                <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <History className="w-4 h-4 text-violet-700" />
                  Historial de Transiciones del Reclamo
                </h3>
                <div className="space-y-2">
                  {isLoadingDetail ? (
                    <div className="flex items-center gap-2 p-4 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-xs">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600 shrink-0" />
                      <span>Cargando historial de auditoría...</span>
                    </div>
                  ) : detailError ? (
                    <div className="p-3 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs">
                      <span>
                        No se pudo cargar el historial debido al error de conexión con el
                        servidor.
                      </span>
                    </div>
                  ) : tracking?.statusHistories && tracking.statusHistories.length > 0 ? (
                    tracking.statusHistories.map((h, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-lg border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <StatusBadge status={h.fromStatus} />
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                          <StatusBadge status={h.toStatus} />
                          <span className="text-slate-700 font-medium ml-1">
                            {h.comment || "Sin comentario"}
                          </span>
                        </div>
                        <span className="text-slate-400 font-mono text-[11px]">
                          {formatDateTime(h.changedAt)}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 italic">
                      Sin historial de cambios registrado.
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Pie del Modal */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
