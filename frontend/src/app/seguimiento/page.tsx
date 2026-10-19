"use client";

import { useState, useEffect, Suspense, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { FileSearch, Search, Loader2, AlertCircle } from "lucide-react";
import { trackClaim, ApiError } from "@/services/claimsApi";
import { ClaimTrackingResponse } from "@/types/claim";
import { TrackingSearchForm } from "@/components/tracking/TrackingSearchForm";
import { TrackingSummaryCard } from "@/components/tracking/TrackingSummaryCard";
import { TrackingTimeline } from "@/components/tracking/TrackingTimeline";

function TrackingContent() {
  const searchParams = useSearchParams();

  const [folio, setFolio] = useState(searchParams.get("folio") || "");
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [isLoading, setIsLoading] = useState(false);
  const [trackingData, setTrackingData] = useState<ClaimTrackingResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = useCallback(async (searchFolio: string, searchEmail: string) => {
    if (!searchFolio.trim() || !searchEmail.trim()) {
      setErrorMessage(
        "Por favor ingrese tanto el número de folio como el correo electrónico."
      );
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setHasSearched(true);

    try {
      const data = await trackClaim(searchFolio.trim(), searchEmail.trim());
      setTrackingData(data);
    } catch (err: unknown) {
      setTrackingData(null);
      if (err instanceof ApiError) {
        if (err.status === 404) {
          setErrorMessage(
            "No se encontró ningún reclamo registrado con los datos ingresados. Verifique que el número de folio y correo electrónico coincidan con los de su comprobante."
          );
        } else {
          setErrorMessage(err.message || "Error al realizar la consulta.");
        }
      } else {
        setErrorMessage(
          "Error de conexión al servidor backend. Verifique que la API esté activa."
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Búsqueda inicial automática si la URL contiene parámetros
  useEffect(() => {
    const urlFolio = searchParams.get("folio");
    const urlEmail = searchParams.get("email");
    if (urlFolio && urlEmail) {
      const timer = setTimeout(() => {
        handleSearch(urlFolio, urlEmail);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [searchParams, handleSearch]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(folio, email);
  };

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
      {/* Encabezado */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold mb-3 border border-emerald-100">
          <FileSearch className="w-3.5 h-3.5" />
          <span>Portal de Trazabilidad Pública</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Seguimiento de Reclamo
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Ingrese el folio único y el correo electrónico con el que registró su caso para
          consultar su estado y cronología de resoluciones.
        </p>
      </div>

      {/* Formulario de Búsqueda Modular */}
      <TrackingSearchForm
        folio={folio}
        email={email}
        onFolioChange={setFolio}
        onEmailChange={setEmail}
        onSubmit={onSubmit}
        isLoading={isLoading}
      />

      {/* Mensaje de Error / 404 Uniforme */}
      {errorMessage && (
        <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 mb-8 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-sm">
            <h3 className="font-bold text-amber-950 mb-0.5">
              Sin coincidencias en el registro
            </h3>
            <p className="text-amber-800 leading-relaxed">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Resultados de la Consulta */}
      {trackingData && (
        <div className="space-y-6">
          <TrackingSummaryCard tracking={trackingData} />
          <TrackingTimeline histories={trackingData.statusHistories} />
        </div>
      )}

      {/* Estado Inicial vacío */}
      {!trackingData && !errorMessage && !hasSearched && (
        <div className="text-center py-12 px-4 border-2 border-dashed border-slate-200 rounded-2xl">
          <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-600">
            Ingrese su folio y correo registrado para consultar los antecedentes
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Si no recuerda su folio, revise el correo o comprobante de emisión original.
          </p>
        </div>
      )}
    </div>
  );
}

export default function SeguimientoPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-emerald-600" />
          <p className="text-sm">Cargando módulo de seguimiento...</p>
        </div>
      }
    >
      <TrackingContent />
    </Suspense>
  );
}
