import { describe, it, expect } from "vitest";
import { cn, formatDateTime, formatDate, STATUS_CONFIG } from "./utils";

describe("Utils - cn (Tailwind Merge)", () => {
  it("debe concatenar clases simples correctamente", () => {
    const result = cn("px-2", "py-1", "bg-blue-500");
    expect(result).toBe("px-2 py-1 bg-blue-500");
  });

  it("debe resolver colisiones de Tailwind priorizando la última clase", () => {
    const result = cn("p-2", "p-4", "text-red-500", "text-blue-500");
    expect(result).toBe("p-4 text-blue-500");
  });

  it("debe ignorar valores booleanos falsos o condicionales", () => {
    const condition = false;
    const result = cn("base-class", condition && "hidden", null, undefined);
    expect(result).toBe("base-class");
  });
});

describe("Utils - Formato de Fechas", () => {
  it("debe formatear fecha y hora ISO a formato legible", () => {
    const isoDate = "2026-10-18T15:30:00Z";
    const formatted = formatDateTime(isoDate);
    expect(formatted).toBeTruthy();
    expect(formatted).not.toBe("—");
  });

  it("debe devolver un guion si la fecha es nula o indefinida", () => {
    expect(formatDateTime(null)).toBe("—");
    expect(formatDateTime(undefined)).toBe("—");
    expect(formatDateTime("")).toBe("—");
  });

  it("formatDate debe formatear correctamente solo la fecha", () => {
    const isoDate = "2026-10-18T00:00:00Z";
    const formatted = formatDate(isoDate);
    expect(formatted).toBeTruthy();
    expect(formatted).not.toBe("—");
  });
});

describe("Utils - STATUS_CONFIG", () => {
  it("debe tener configuraciones para los 4 estados del ciclo de vida del banco", () => {
    expect(STATUS_CONFIG.Recibido).toBeDefined();
    expect(STATUS_CONFIG.EnProceso).toBeDefined();
    expect(STATUS_CONFIG.Resuelto).toBeDefined();
    expect(STATUS_CONFIG.Rechazado).toBeDefined();
  });

  it("cada estado debe tener label, bgClass y dotClass válidos", () => {
    const statuses = ["Recibido", "EnProceso", "Resuelto", "Rechazado"];
    for (const status of statuses) {
      const config = STATUS_CONFIG[status];
      expect(config.label).toBeTruthy();
      expect(config.bgClass).toBeTruthy();
      expect(config.dotClass).toBeTruthy();
    }
  });
});
