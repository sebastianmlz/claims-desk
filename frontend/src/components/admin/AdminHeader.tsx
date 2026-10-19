import { Shield, RefreshCw, AlertCircle, LogOut, ShieldCheck } from "lucide-react";

interface AdminHeaderProps {
  onRefresh: () => void;
  onLogout: () => void;
  isLoading: boolean;
  authError: string | null;
}

export function AdminHeader({
  onRefresh,
  onLogout,
  isLoading,
  authError,
}: AdminHeaderProps) {
  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-semibold mb-2">
            <Shield className="w-3.5 h-3.5 text-violet-300" />
            <span>Portal de Operaciones Internas</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Panel de Administración de Reclamos
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Gestión de casos, control de plazos SLA y auditoría de transiciones
            operativas.
          </p>
        </div>

        {/* Acciones del Operador */}
        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Sesión Autorizada</span>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            title="Refrescar listado"
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg shadow-2xs transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            <span>Actualizar</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            title="Cerrar sesión administrativa"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Salir</span>
          </button>
        </div>
      </div>

      {authError && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-rose-800 text-sm"
        >
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold">Fallo en la Consulta Administrativa</p>
            <p className="text-rose-700 mt-0.5">{authError}</p>
          </div>
        </div>
      )}
    </>
  );
}
