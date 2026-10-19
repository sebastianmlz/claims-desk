"use client";

import { Hash, Mail, Search, Loader2 } from "lucide-react";

interface TrackingSearchFormProps {
  folio: string;
  email: string;
  onFolioChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
}

export function TrackingSearchForm({
  folio,
  email,
  onFolioChange,
  onEmailChange,
  onSubmit,
  isLoading,
}: TrackingSearchFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs mb-8"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
        {/* Folio */}
        <div>
          <label
            htmlFor="folio"
            className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
          >
            Número de Folio <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Hash className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              id="folio"
              type="text"
              value={folio}
              onChange={(e) => onFolioChange(e.target.value)}
              placeholder="Ej: REC-2026-000001"
              required
              className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-slate-300 font-mono text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
            />
          </div>
        </div>

        {/* Correo */}
        <div>
          <label
            htmlFor="email"
            className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
          >
            Correo Registrado <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              placeholder="correo@ejemplo.com"
              required
              className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-emerald-700 text-white font-semibold text-sm hover:bg-emerald-800 disabled:opacity-50 transition-colors shadow-xs cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Buscando caso en el sistema...</span>
            </>
          ) : (
            <>
              <Search className="w-4 h-4" />
              <span>Consultar Estado</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
