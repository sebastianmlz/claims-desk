"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { ClaimForm } from "@/components/claims/ClaimForm";
import { ClaimSuccessCard } from "@/components/claims/ClaimSuccessCard";
import { CreateClaimResponse } from "@/types/claim";

export default function ReclamosPage() {
  const [createdClaim, setCreatedClaim] = useState<CreateClaimResponse | null>(null);

  const handleSuccess = (claim: CreateClaimResponse) => {
    setCreatedClaim(claim);
  };

  const handleReset = () => {
    setCreatedClaim(null);
  };

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-2xl mx-auto">
      {!createdClaim ? (
        <>
          {/* Encabezado */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold mb-3 border border-emerald-100">
              <FileText className="w-3.5 h-3.5" />
              <span>Formulario Oficial de Solicitud</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Registro de Reclamo
            </h1>
            <p className="text-slate-600 text-sm mt-1">
              Complete los siguientes campos para registrar formalmente su solicitud ante
              el banco. Todos los requerimientos cuentan con un compromiso de respuesta
              legal de 5 días hábiles.
            </p>
          </div>

          <ClaimForm onSuccess={handleSuccess} />
        </>
      ) : (
        <ClaimSuccessCard claim={createdClaim} onReset={handleReset} />
      )}
    </div>
  );
}
