import {
  AdminClaimListItem,
  ClaimTrackingResponse,
  CreateClaimRequest,
  CreateClaimResponse,
  HttpValidationProblemDetails,
  PaginatedList,
  UpdateClaimStatusRequest,
  UpdateClaimStatusResponse,
} from "@/types/claim";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export interface AdminLoginResponse {
  accessToken: string;
  expiresAt: string;
}

/**
 * Error tipado para capturar código HTTP y errores de validación RFC 7807 del backend.
 */
export class ApiError extends Error {
  status: number;
  validationErrors?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    validationErrors?: Record<string, string[]>
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.validationErrors = validationErrors;
  }
}

/**
 * Procesa la respuesta HTTP y extrae el payload JSON o formatea el error de la API.
 */
async function handleResponse<T>(response: Response): Promise<T> {
  if (response.ok) {
    if (response.status === 204) {
      return {} as T;
    }
    return (await response.json()) as T;
  }

  let errorMessage = `Error del servidor (${response.status})`;
  let validationErrors: Record<string, string[]> | undefined;

  try {
    const errorBody = await response.json();
    if (errorBody) {
      const problem = errorBody as HttpValidationProblemDetails & {
        message?: string;
      };

      if (problem.errors && Object.keys(problem.errors).length > 0) {
        validationErrors = problem.errors;
        const firstKey = Object.keys(problem.errors)[0];
        errorMessage = problem.errors[firstKey][0] || problem.title || errorMessage;
      } else if (problem.detail) {
        errorMessage = problem.detail;
      } else if (problem.message) {
        errorMessage = problem.message;
      } else if (problem.title) {
        errorMessage = problem.title;
      }
    }
  } catch {
    // Si el cuerpo no es JSON legible, mantener mensaje genérico con status
  }

  throw new ApiError(errorMessage, response.status, validationErrors);
}

/**
 * Registra un nuevo reclamo ciudadano (POST /api/claims).
 */
export async function registerClaim(
  data: CreateClaimRequest
): Promise<CreateClaimResponse> {
  const response = await fetch(`${API_BASE_URL}/claims`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(data),
  });

  return handleResponse<CreateClaimResponse>(response);
}

/**
 * Consulta el estado y trazabilidad de un reclamo público con Folio y Correo (GET /api/claims/{folio}?email=...).
 */
export async function trackClaim(
  folio: string,
  email: string
): Promise<ClaimTrackingResponse> {
  const query = new URLSearchParams({ email: email.trim().toLowerCase() });
  const response = await fetch(
    `${API_BASE_URL}/claims/${encodeURIComponent(folio.trim())}?${query.toString()}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    }
  );

  return handleResponse<ClaimTrackingResponse>(response);
}

/**
 * Obtiene el listado paginado de reclamos para el panel administrativo (GET /api/admin/claims).
 */
export async function fetchAdminClaims(
  accessToken: string,
  status?: string,
  page = 1,
  pageSize = 20
): Promise<PaginatedList<AdminClaimListItem>> {
  const params = new URLSearchParams();
  if (status && status !== "ALL") {
    params.set("status", status.trim());
  }
  params.set("page", page.toString());
  params.set("pageSize", pageSize.toString());

  const response = await fetch(`${API_BASE_URL}/admin/claims?${params.toString()}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    cache: "no-store",
  });

  return handleResponse<PaginatedList<AdminClaimListItem>>(response);
}

/**
 * Actualiza el estado de un reclamo en el panel de administración (PATCH /api/admin/claims/{folio}/status).
 */
export async function updateAdminClaimStatus(
  folio: string,
  data: UpdateClaimStatusRequest,
  accessToken: string
): Promise<UpdateClaimStatusResponse> {
  const response = await fetch(
    `${API_BASE_URL}/admin/claims/${encodeURIComponent(folio.trim())}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(data),
    }
  );

  return handleResponse<UpdateClaimStatusResponse>(response);
}

/** Intercambia la clave administrativa por un JWT de corta duración. */
export async function loginAdmin(apiKey: string): Promise<AdminLoginResponse> {
  const response = await fetch(`${API_BASE_URL}/admin/auth/login`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "X-Api-Key": apiKey,
    },
    cache: "no-store",
  });

  return handleResponse<AdminLoginResponse>(response);
}
