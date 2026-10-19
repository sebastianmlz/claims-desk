"use client";

import { useState } from "react";
import { Shield, Key, Loader2, AlertCircle, Eye, EyeOff } from "lucide-react";
import { loginAdmin, ApiError } from "@/services/claimsApi";

interface AdminLoginCardProps {
  onAuthenticated: (accessToken: string) => void;
}

export function AdminLoginCard({ onAuthenticated }: AdminLoginCardProps) {
  const [keyInput, setKeyInput] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim()) {
      setError("Por favor ingrese la clave administrativa.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const session = await loginAdmin(keyInput.trim());
      onAuthenticated(session.accessToken);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          setError("Acceso no autorizado (401). La clave ingresada es inválida.");
        } else {
          setError(err.message || "Error al validar credenciales.");
        }
      } else {
        setError(
          "No se pudo conectar con el servidor backend. Verifique que la API esté activa en http://localhost:5000."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-md mx-auto">
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-center">
        <div className="w-14 h-14 bg-slate-900 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xs">
          <Shield className="w-7 h-7" />
        </div>

        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mb-1">
          Acceso Administrativo
        </h1>
        <p className="text-slate-600 text-xs sm:text-sm mb-6">
          Módulo restringido para analistas y supervisores. Ingrese su clave autorizada
          para continuar.
        </p>

        {error && (
          <div
            role="alert"
            className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-left text-xs text-rose-800"
          >
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
            <p className="font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div>
            <label
              htmlFor="admin-key"
              className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
            >
              Clave de Acceso
            </label>
            <div className="relative">
              <Key className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                id="admin-key"
                type={showKey ? "text" : "password"}
                value={keyInput}
                onChange={(e) => {
                  setKeyInput(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Ingrese clave administrativa..."
                required
                disabled={isLoading}
                aria-invalid={!!error}
                className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-slate-300 font-mono text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                aria-label={showKey ? "Ocultar clave" : "Mostrar clave"}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 transition-colors"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 text-white font-semibold text-sm hover:bg-emerald-800 disabled:opacity-50 transition-colors shadow-xs cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verificando con el servidor...</span>
              </>
            ) : (
              <span>Ingresar al Panel</span>
            )}
          </button>
        </form>

        {/* Nota institucional */}
        <div className="mt-6 pt-4 border-t border-slate-100 text-[11px] text-slate-500 text-left bg-slate-50 p-3 rounded-lg border border-slate-200">
          <span className="font-semibold text-slate-700 block mb-0.5">
            🔒 Acceso Restringido:
          </span>
          Ingrese la clave institucional asignada para administración. Para fines de
          evaluación de la prueba técnica, consulte la clave de prueba documentada en el
          archivo{" "}
          <code className="bg-slate-200 px-1 py-0.5 rounded font-mono text-slate-700">
            README.md
          </code>
          .
        </div>
      </div>
    </div>
  );
}
