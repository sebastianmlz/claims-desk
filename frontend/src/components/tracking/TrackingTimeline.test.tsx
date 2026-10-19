import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TrackingTimeline } from "./TrackingTimeline";
import { ClaimStatusHistoryItem } from "@/types/claim";

describe("Componente: TrackingTimeline", () => {
  it("debe mostrar mensaje cuando no existen transiciones previas", () => {
    render(<TrackingTimeline histories={[]} />);
    expect(
      screen.getByText("Aún no se registran transiciones de estado para este caso.")
    ).toBeInTheDocument();
  });

  it("debe renderizar el historial con estados y comentarios", () => {
    const mockHistories: ClaimStatusHistoryItem[] = [
      {
        fromStatus: "Recibido",
        toStatus: "EnProceso",
        comment: "Asignado a operador para revisión de antecedentes.",
        changedAt: "2026-10-18T10:00:00Z",
      },
      {
        fromStatus: "EnProceso",
        toStatus: "Resuelto",
        comment: "Reembolso procesado en cuenta corriente del cliente.",
        changedAt: "2026-10-18T14:30:00Z",
      },
    ];

    render(<TrackingTimeline histories={mockHistories} />);

    expect(
      screen.getByText("Asignado a operador para revisión de antecedentes.")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Reembolso procesado en cuenta corriente del cliente.")
    ).toBeInTheDocument();
  });
});
