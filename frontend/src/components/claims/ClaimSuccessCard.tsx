"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle, Copy, Check, Calendar, ArrowRight } from "lucide-react";
import { CreateClaimResponse } from "@/types/claim";
import { formatDateTime } from "@/lib/utils";

interface ClaimSuccessCardProps {
  claim: CreateClaimResponse;
  onReset: () => void;
}

export function ClaimSuccessCard({ claim, onReset }: ClaimSuccessCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyFolio = async () => {
    try {
      await navigator.clipboard.writeText(claim.folio);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback si clipboard no está disponible
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-emerald-200 p-8 shadow-sm text-center">
      <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-5 shadow-xs">
        <CheckCircle className="w-10 h-10" />
      </div>

      <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 mb-3">
        Ingreso Confirmado en Sistema
      </span>

      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
        ¡Reclamo Registrado con Éxito!
      </h1>
      <p className="text-slate-600 text-sm max-w-md mx-auto mb-6">
        Su requerimiento ha sido registrado formalmente. Conserve su número de folio para
        realizar seguimiento a su caso.
      </p>

      {/* Tarjeta de Folio y Plazo Normativo */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-6 text-left space-y-4">
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
            Número de Folio Único Asignado
          </label>
          <div className="flex items-center justify-between bg-white border border-slate-300 rounded-lg px-4 py-2.5">
            <span className="font-mono text-xl sm:text-2xl font-bold text-violet-900 tracking-wide">
              {claim.folio}
            </span>
            <button
              type="button"
              onClick={handleCopyFolio}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">¡Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
          <div>
            <span className="text-xs text-slate-500 font-medium block">
              Fecha de Registro
            </span>
            <span className="text-sm font-semibold text-slate-800">
              {formatDateTime(claim.createdAt)}
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-emerald-600" />
              Fecha Estimada de Respuesta (SLA)
            </span>
            <span className="text-sm font-bold text-emerald-700">
              {formatDateTime(claim.dueDate)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        {/* El enlace conserva el folio en la URL pero omite el correo para no exponerlo en historial/logs */}
        <Link
          href={`/seguimiento?folio=${encodeURIComponent(claim.folio)}`}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 text-white font-semibold text-sm hover:bg-emerald-800 transition-colors shadow-xs"
        >
          Consultar Estado del Reclamo
          <ArrowRight className="w-4 h-4" />
        </Link>
        <button
          type="button"
          onClick={onReset}
          className="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-100 transition-colors cursor-pointer"
        >
          Ingresar Otro Reclamo
        </button>
      </div>
    </div>
  );
}
