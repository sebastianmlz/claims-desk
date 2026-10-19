import { Suspense } from "react";
import Link from "next/link";
import {
  FilePlus2,
  Search,
  ShieldCheck,
  Clock,
  CheckCircle2,
  ArrowRight,
  Building,
  HeartHandshake,
} from "lucide-react";

interface PublicClaimStatsResponse {
  totalClaims: number;
}

async function getPublicClaimCount(): Promise<number | null> {
  try {
    const apiBaseUrl = process.env.INTERNAL_API_URL
      ? `${process.env.INTERNAL_API_URL}/api`
      : process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

    const response = await fetch(`${apiBaseUrl}/claims/stats`, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    });

    if (response.ok) {
      const data = (await response.json()) as PublicClaimStatsResponse;
      return data.totalClaims;
    }
  } catch {
    // El contenido institucional permanece visible aunque la API no responda.
  }

  return null;
}

async function ClaimImpactSection() {
  const totalClaims = await getPublicClaimCount();

  return <ClaimImpactCard totalClaims={totalClaims} />;
}

function ClaimImpactFallback() {
  return <ClaimImpactCard totalClaims={null} />;
}

function ClaimImpactCard({ totalClaims }: { totalClaims: number | null }) {
  return (
    <section
      aria-live="polite"
      className="mb-10 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-violet-50 px-6 py-8 text-center shadow-xs sm:px-10"
    >
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
        <HeartHandshake className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
        {totalClaims === null
          ? "Estamos aquí para escucharte"
          : `Hemos recibido ${totalClaims.toLocaleString("es-BO")} ${totalClaims === 1 ? "reclamo" : "reclamos"}`}
      </h2>
      <p className="mt-2 text-sm text-slate-600 sm:text-base">
        Estamos aquí para escucharte y atender cada caso con responsabilidad.
      </p>
    </section>
  );
}

/**
 * La página y el total público agregado se renderizan en el servidor.
 */
export default function HomePage() {
  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Hero Section */}
      <section className="text-center py-10 sm:py-14 bg-gradient-to-b from-emerald-50 to-transparent rounded-2xl border border-emerald-100/60 p-6 sm:p-10 mb-10 shadow-xs">
        {/* Compromisos del servicio */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
            <Clock className="w-3.5 h-3.5" />
            <span>Resolución Normativa: 5 Días Hábiles</span>
          </div>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
          Plataforma de Atención y Reclamos
        </h1>
        <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto mb-8 leading-relaxed">
          Canal formal y transparente para registrar sus requerimientos, realizar
          seguimiento en tiempo real y asegurar una respuesta oportuna.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/reclamos"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-emerald-700 text-white font-semibold text-sm shadow-sm hover:bg-emerald-800 transition-all focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
          >
            <FilePlus2 className="w-4 h-4" />
            Ingresar Nuevo Reclamo
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
          <Link
            href="/seguimiento"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white text-violet-800 font-semibold text-sm border border-violet-200 shadow-xs hover:bg-violet-50 transition-all focus:ring-2 focus:ring-violet-500 focus:ring-offset-2"
          >
            <Search className="w-4 h-4 text-violet-700" />
            Consultar Reclamo Existente
          </Link>
        </div>
      </section>

      <Suspense fallback={<ClaimImpactFallback />}>
        <ClaimImpactSection />
      </Suspense>

      {/* Características del Servicio */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {/* Card 1: Registro */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-lg bg-violet-50 text-violet-700 flex items-center justify-center mb-4">
              <FilePlus2 className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-2">Ingreso de Reclamos</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Complete el formulario con sus datos de contacto y el detalle de su
              situación. Obtendrá de inmediato un folio único anual comprobatorio.
            </p>
          </div>
          <Link
            href="/reclamos"
            className="text-sm font-semibold text-violet-700 hover:text-violet-800 inline-flex items-center gap-1 group mt-2"
          >
            Comenzar registro
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Card 2: Seguimiento */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
              <Search className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-2">
              Seguimiento Transparente
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Consulte la cronología y estado de su requerimiento ingresando su número de
              folio y el correo registrado, bajo estrictas normas de privacidad.
            </p>
          </div>
          <Link
            href="/seguimiento"
            className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1 group mt-2"
          >
            Rastrear requerimiento
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Card 3: Administración */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-2">
              Panel Administrativo
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Módulo protegido con clave para analistas con control de estados,
              justificación obligatoria de decisiones y alertas de vencimiento SLA.
            </p>
          </div>
          <Link
            href="/admin"
            className="text-sm font-semibold text-slate-700 hover:text-slate-900 inline-flex items-center gap-1 group mt-2"
          >
            Acceso analistas
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>

      {/* Normativa y Garantías */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8">
        <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Building className="w-5 h-5 text-emerald-700" />
          Garantías del Servicio de Atención
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-slate-600">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
            <span>
              <strong>Folio Atómico:</strong> Trazabilidad anual inalterable asegurada por
              el sistema central.
            </span>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
            <span>
              <strong>Plazo Legal de 5 Días:</strong> Excluye fines de semana para cálculo
              fidedigno de vencimiento.
            </span>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
            <span>
              <strong>Protección de Datos:</strong> Respuestas públicas protegidas contra
              enumeración y recolección indebida.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
