import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { AdminLoginCard } from "./AdminLoginCard";
import * as claimsApi from "@/services/claimsApi";

describe("Componente: AdminLoginCard", () => {
  it("debe renderizar el campo de clave y la nota para el evaluador", () => {
    const handleAuth = vi.fn();
    render(<AdminLoginCard onAuthenticated={handleAuth} />);

    expect(screen.getByLabelText(/Clave de Acceso/i)).toBeInTheDocument();
    expect(screen.getByText(/Acceso Restringido/i)).toBeInTheDocument();
  });

  it("debe mostrar error si se ingresa una clave incorrecta (401)", async () => {
    const handleAuth = vi.fn();
    vi.spyOn(claimsApi, "loginAdmin").mockRejectedValueOnce(
      new claimsApi.ApiError("No autorizado", 401)
    );

    render(<AdminLoginCard onAuthenticated={handleAuth} />);

    const input = screen.getByLabelText(/Clave de Acceso/i);
    fireEvent.change(input, { target: { value: "clave-invalida" } });

    const btn = screen.getByRole("button", { name: /Ingresar al Panel/i });
    fireEvent.click(btn);

    await waitFor(() => {
      expect(screen.getByText(/Acceso no autorizado \(401\)/i)).toBeInTheDocument();
    });

    expect(handleAuth).not.toHaveBeenCalled();
  });

  it("debe llamar a onAuthenticated si la clave es válida", async () => {
    const handleAuth = vi.fn();
    vi.spyOn(claimsApi, "loginAdmin").mockResolvedValueOnce({
      accessToken: "jwt-admin-token",
      expiresAt: "2026-10-18T12:00:00Z",
    });

    render(<AdminLoginCard onAuthenticated={handleAuth} />);

    const input = screen.getByLabelText(/Clave de Acceso/i);
    fireEvent.change(input, { target: { value: "reclamos-admin-secret-key-2026" } });

    const btn = screen.getByRole("button", { name: /Ingresar al Panel/i });
    fireEvent.click(btn);

    await waitFor(() => {
      expect(handleAuth).toHaveBeenCalledWith("jwt-admin-token");
    });
  });
});
