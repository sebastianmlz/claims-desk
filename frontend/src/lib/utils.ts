import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combina clases de Tailwind CSS sin conflictos ni redundancias.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formatea una fecha ISO UTC en formato legible en español.
 */
export function formatDateTime(dateString: string | null | undefined): string {
  if (!dateString) return "—";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat("es-BO", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  } catch {
    return dateString;
  }
}

/**
 * Formatea una fecha solo día/mes/año en español.
 */
export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return "—";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat("es-BO", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
  } catch {
    return dateString;
  }
}

/**
 * Configuración visual y semántica para los estados de reclamos según las reglas de negocio del banco:
 * Recibido, EnProceso, Resuelto, Rechazado.
 */
export const STATUS_CONFIG: Record<
  string,
  {
    label: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
    dotClass: string;
    description: string;
  }
> = {
  Recibido: {
    label: "Recibido",
    bgClass: "bg-amber-50 text-amber-800",
    textClass: "text-amber-800",
    borderClass: "border-amber-300",
    dotClass: "bg-amber-500",
    description:
      "Reclamo ingresado en el sistema, en espera de asignación y revisión inicial.",
  },
  Pendiente: {
    label: "Recibido",
    bgClass: "bg-amber-50 text-amber-800",
    textClass: "text-amber-800",
    borderClass: "border-amber-300",
    dotClass: "bg-amber-500",
    description: "Reclamo ingresado en el sistema, en espera de asignación.",
  },
  EnProceso: {
    label: "En Proceso",
    bgClass: "bg-violet-50 text-violet-800",
    textClass: "text-violet-800",
    borderClass: "border-violet-300",
    dotClass: "bg-violet-500",
    description:
      "El reclamo está siendo analizado activamente por el equipo de operaciones.",
  },
  EnRevision: {
    label: "En Proceso",
    bgClass: "bg-violet-50 text-violet-800",
    textClass: "text-violet-800",
    borderClass: "border-violet-300",
    dotClass: "bg-violet-500",
    description: "El reclamo está siendo analizado activamente por el equipo.",
  },
  Resuelto: {
    label: "Resuelto",
    bgClass: "bg-emerald-50 text-emerald-800",
    textClass: "text-emerald-800",
    borderClass: "border-emerald-300",
    dotClass: "bg-emerald-500",
    description: "Reclamo resuelto con gestión finalizada conforme.",
  },
  Rechazado: {
    label: "Rechazado",
    bgClass: "bg-rose-50 text-rose-800",
    textClass: "text-rose-800",
    borderClass: "border-rose-300",
    dotClass: "bg-rose-500",
    description: "Reclamo desestimado conforme a los antecedentes y normativa evaluada.",
  },
};
