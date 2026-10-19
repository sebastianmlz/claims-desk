import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatusBadge } from "./StatusBadge";

describe("Componente: StatusBadge", () => {
  it("debe renderizar el texto 'Recibido' para el estado correspondiente", () => {
    render(<StatusBadge status="Recibido" />);
    expect(screen.getByText("Recibido")).toBeInTheDocument();
  });

  it("debe renderizar el texto 'En Proceso' para el estado EnProceso", () => {
    render(<StatusBadge status="EnProceso" />);
    expect(screen.getByText("En Proceso")).toBeInTheDocument();
  });

  it("debe renderizar el texto 'Resuelto' para el estado Resuelto", () => {
    render(<StatusBadge status="Resuelto" />);
    expect(screen.getByText("Resuelto")).toBeInTheDocument();
  });

  it("debe renderizar el texto 'Rechazado' para el estado Rechazado", () => {
    render(<StatusBadge status="Rechazado" />);
    expect(screen.getByText("Rechazado")).toBeInTheDocument();
  });

  it("debe renderizar estado desconocido con fallback limpio", () => {
    render(<StatusBadge status="Desconocido" />);
    expect(screen.getByText("Desconocido")).toBeInTheDocument();
  });
});
