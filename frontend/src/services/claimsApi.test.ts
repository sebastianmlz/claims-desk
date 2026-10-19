import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  ApiError,
  fetchAdminClaims,
  loginAdmin,
  registerClaim,
  trackClaim,
  updateAdminClaimStatus,
} from "./claimsApi";

describe("ClaimsApi - ApiError y Cliente REST", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("debe instanciar correctamente el error con status y mensaje", () => {
    const error = new ApiError("Error de prueba", 400);
    expect(error.name).toBe("ApiError");
    expect(error.status).toBe(400);
    expect(error.message).toBe("Error de prueba");
    expect(error.validationErrors).toBeUndefined();
  });

  it("debe almacenar los errores de validación RFC 7807 por campo", () => {
    const validationErrors = {
      fullName: ["El nombre es obligatorio."],
      email: ["Formato de correo inválido."],
    };
    const error = new ApiError("Validación fallida", 400, validationErrors);

    expect(error.status).toBe(400);
    expect(error.validationErrors).toEqual(validationErrors);
    expect(error.validationErrors?.fullName).toContain("El nombre es obligatorio.");
  });

  it("registerClaim debe procesar y arrojar ApiError ante respuesta 400 con ProblemDetails RFC 7807", async () => {
    const mockProblemDetails = {
      type: "https://tools.ietf.org/html/rfc9110#section-15.5.1",
      title: "One or more validation errors occurred.",
      status: 400,
      errors: {
        description: ["La descripción debe tener entre 20 y 2000 caracteres."],
      },
    };

    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => mockProblemDetails,
    } as unknown as Response);

    await expect(
      registerClaim({
        fullName: "Prueba",
        documentId: "123456",
        email: "test@test.com",
        claimType: "Atencion",
        description: "Corta",
      })
    ).rejects.toThrow(ApiError);
  });

  it("trackClaim debe arrojar ApiError con status 404 ante reclamo inexistente", async () => {
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: false,
      status: 404,
      json: async () => ({
        title: "No encontrado",
        status: 404,
        detail: "No se encontró ningún reclamo que coincida.",
      }),
    } as unknown as Response);

    try {
      await trackClaim("REC-2026-999999", "nadie@correo.com");
      expect.unreachable("Debió lanzar un error");
    } catch (err: unknown) {
      expect(err).toBeInstanceOf(ApiError);
      expect((err as ApiError).status).toBe(404);
    }
  });

  it("loginAdmin debe enviar la clave por X-Api-Key y devolver el JWT", async () => {
    const session = {
      accessToken: "signed-admin-token",
      expiresAt: "2026-10-18T20:00:00Z",
    };
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => session,
    } as unknown as Response);

    await expect(loginAdmin("configured-key")).resolves.toEqual(session);

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/admin/auth/login"),
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ "X-Api-Key": "configured-key" }),
        cache: "no-store",
      })
    );
  });

  it("fetchAdminClaims debe enviar el JWT como Bearer y respetar los filtros", async () => {
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        items: [],
        totalCount: 0,
        page: 1,
        pageSize: 10,
        totalPages: 0,
      }),
    } as unknown as Response);

    await fetchAdminClaims("signed-admin-token", "Recibido", 2, 10);

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/admin/claims?status=Recibido&page=2&pageSize=10"),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer signed-admin-token",
        }),
        cache: "no-store",
      })
    );
  });

  it("updateAdminClaimStatus debe enviar el JWT y el comentario en el PATCH", async () => {
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        folio: "REC-2026-000001",
        status: "EnProceso",
        updatedAt: "2026-10-18T19:00:00Z",
      }),
    } as unknown as Response);

    await updateAdminClaimStatus(
      "REC-2026-000001",
      { status: "EnProceso", comment: "Iniciamos la revisión." },
      "signed-admin-token"
    );

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/admin/claims/REC-2026-000001/status"),
      expect.objectContaining({
        method: "PATCH",
        headers: expect.objectContaining({
          Authorization: "Bearer signed-admin-token",
          "Content-Type": "application/json",
        }),
        body: JSON.stringify({ status: "EnProceso", comment: "Iniciamos la revisión." }),
      })
    );
  });
});
