import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AdminClaimModal } from "./AdminClaimModal";
import { AdminClaimListItem, ClaimTrackingResponse } from "@/types/claim";

describe("Componente: AdminClaimModal", () => {
  const dummyClaim: AdminClaimListItem = {
    id: "1",
    folio: "REC-2026-000001",
    fullName: "Juan Perez",
    documentId: "1234567 LP",
    claimType: "Producto",
    status: "Recibido",
    createdAt: "2026-03-01T10:00:00Z",
    dueDate: "2026-03-08T18:00:00Z",
    email: "juan@example.com",
    phone: "+59170012345",
    isOverdue: false,
  };

  const dummyTracking: ClaimTrackingResponse = {
    folio: "REC-2026-000001",
    fullName: "Juan Perez",
    claimType: "Producto",
    status: "Recibido",
    description: "Cobro indebido de comisión en tarjeta de débito.",
    createdAt: "2026-03-01T10:00:00Z",
    dueDate: "2026-03-08T18:00:00Z",
    isOverdue: false,
    statusHistories: [
      {
        fromStatus: "Recibido",
        toStatus: "Recibido",
        comment: "Reclamo registrado inicialmente",
        changedAt: "2026-03-01T10:00:00Z",
      },
    ],
  };

  it("debe asociar correctamente las etiquetas a los controles del formulario (accesibilidad)", () => {
    render(
      <AdminClaimModal
        claim={dummyClaim}
        tracking={dummyTracking}
        isLoadingDetail={false}
        accessToken="test-token"
        onClose={vi.fn()}
        onStatusUpdated={vi.fn()}
      />
    );

    // Comprobar que getByLabelText localiza los controles mediante htmlFor/id
    const statusSelect = screen.getByLabelText(/Nuevo Estado/i);
    expect(statusSelect).toBeInTheDocument();
    expect(statusSelect.tagName).toBe("SELECT");

    const commentTextarea = screen.getByLabelText(/Comentario de Transición/i);
    expect(commentTextarea).toBeInTheDocument();
    expect(commentTextarea.tagName).toBe("TEXTAREA");
  });

  it("debe mostrar el banner de error explícito y permitir reintentar si falla la carga del detalle", () => {
    const handleRetry = vi.fn();
    render(
      <AdminClaimModal
        claim={dummyClaim}
        tracking={null}
        isLoadingDetail={false}
        detailError="Error de red al consultar el servidor"
        onRetryDetail={handleRetry}
        accessToken="test-token"
        onClose={vi.fn()}
        onStatusUpdated={vi.fn()}
      />
    );

    expect(
      screen.getByText(/Error al cargar el detalle del reclamo/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Error de red al consultar el servidor/i)
    ).toBeInTheDocument();

    const retryBtn = screen.getByRole("button", { name: /Reintentar/i });
    expect(retryBtn).toBeInTheDocument();

    fireEvent.click(retryBtn);
    expect(handleRetry).toHaveBeenCalledTimes(1);
  });

  it("debe mostrar indicador de carga cuando isLoadingDetail es verdadero", () => {
    render(
      <AdminClaimModal
        claim={dummyClaim}
        tracking={null}
        isLoadingDetail={true}
        accessToken="test-token"
        onClose={vi.fn()}
        onStatusUpdated={vi.fn()}
      />
    );

    expect(screen.getByText(/Cargando expediente.../i)).toBeInTheDocument();
  });

  it("debe mostrar el detalle y el historial cuando la carga es exitosa", () => {
    render(
      <AdminClaimModal
        claim={dummyClaim}
        tracking={dummyTracking}
        isLoadingDetail={false}
        accessToken="test-token"
        onClose={vi.fn()}
        onStatusUpdated={vi.fn()}
      />
    );

    expect(
      screen.getByText(/Cobro indebido de comisión en tarjeta de débito./i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Reclamo registrado inicialmente/i)).toBeInTheDocument();
  });
});
