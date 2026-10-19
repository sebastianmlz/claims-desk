import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ClaimForm } from "./ClaimForm";
import * as claimsApi from "@/services/claimsApi";

describe("Componente: ClaimForm", () => {
  it("debe mostrar errores requeridos si se envía el formulario vacío", async () => {
    const handleSuccess = vi.fn();
    render(<ClaimForm onSuccess={handleSuccess} />);

    const submitBtn = screen.getByRole("button", { name: /Enviar Reclamo Formal/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("El nombre completo es obligatorio.")).toBeInTheDocument();
      expect(
        screen.getByText("El documento de identidad (CI) es obligatorio.")
      ).toBeInTheDocument();
      expect(
        screen.getByText("El correo electrónico es obligatorio.")
      ).toBeInTheDocument();
      expect(screen.getByText("La descripción es obligatoria.")).toBeInTheDocument();
    });

    expect(handleSuccess).not.toHaveBeenCalled();
  });

  it("debe validar longitud de descripción entre 20 y 2000 caracteres", async () => {
    const handleSuccess = vi.fn();
    render(<ClaimForm onSuccess={handleSuccess} />);

    const descInput = screen.getByPlaceholderText(/Describa de manera clara y precisa/i);
    fireEvent.change(descInput, { target: { value: "Muy corta" } }); // 9 caracteres

    const submitBtn = screen.getByRole("button", { name: /Enviar Reclamo Formal/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(
        screen.getByText("La descripción debe tener entre 20 y 2000 caracteres.")
      ).toBeInTheDocument();
    });
  });

  it("debe validar formato de teléfono si fue ingresado", async () => {
    const handleSuccess = vi.fn();
    render(<ClaimForm onSuccess={handleSuccess} />);

    const phoneInput = screen.getByPlaceholderText(/Ej: 71234567 o \+59171234567/i);
    fireEvent.change(phoneInput, { target: { value: "abc 123" } });

    const submitBtn = screen.getByRole("button", { name: /Enviar Reclamo Formal/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(
        screen.getByText(/El teléfono debe contener entre 7 y 15 dígitos numéricos/i)
      ).toBeInTheDocument();
    });
  });

  it("debe llamar a registerClaim y onSuccess cuando los datos son válidos", async () => {
    const handleSuccess = vi.fn();
    const mockResponse = {
      folio: "REC-2026-000009",
      status: "Recibido",
      createdAt: "2026-10-18T12:00:00Z",
      dueDate: "2026-10-25T12:00:00Z",
    };

    vi.spyOn(claimsApi, "registerClaim").mockResolvedValueOnce(mockResponse);

    render(<ClaimForm onSuccess={handleSuccess} />);

    fireEvent.change(screen.getByPlaceholderText(/Ej: Roberto Gómez Bolaños/i), {
      target: { value: "Juan Pérez Valdez" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Ej: 1234567 LP/i), {
      target: { value: "7654321 SC" },
    });
    fireEvent.change(screen.getByPlaceholderText(/nombre@ejemplo.com/i), {
      target: { value: "juan@ejemplo.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Ej: 71234567 o \+59171234567/i), {
      target: { value: "71234567" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Describa de manera clara y precisa/i), {
      target: {
        value:
          "Reclamo detallado con más de veinte caracteres sobre cobros no reconocidos.",
      },
    });

    const submitBtn = screen.getByRole("button", { name: /Enviar Reclamo Formal/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(claimsApi.registerClaim).toHaveBeenCalledTimes(1);
      expect(handleSuccess).toHaveBeenCalledWith(mockResponse, "juan@ejemplo.com");
    });
  });
});
