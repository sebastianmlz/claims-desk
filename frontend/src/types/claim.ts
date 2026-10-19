/**
 * Estados del ciclo de vida de un reclamo en el dominio del banco.
 */
export type ClaimStatus = "Recibido" | "EnProceso" | "Resuelto" | "Rechazado";

/**
 * Catálogo de tipos de reclamo permitidos por la normativa.
 */
export type ClaimType = "Producto" | "Atencion" | "Cobros" | "Otro";

/**
 * Petición para registrar un nuevo reclamo público (POST /api/claims).
 */
export interface CreateClaimRequest {
  fullName: string;
  documentId: string;
  email: string;
  phone?: string;
  claimType: string;
  description: string;
}

/**
 * Respuesta devuelta tras el registro exitoso (HTTP 201 Created).
 */
export interface CreateClaimResponse {
  folio: string;
  status: string;
  createdAt: string;
  dueDate: string;
}

/**
 * Detalle individual en el historial de transiciones de estado.
 */
export interface ClaimStatusHistoryItem {
  fromStatus: string;
  toStatus: string;
  comment?: string | null;
  changedAt: string;
}

/**
 * Respuesta para la consulta pública de seguimiento (GET /api/claims/{folio}?email=...).
 */
export interface ClaimTrackingResponse {
  folio: string;
  fullName: string;
  claimType: string;
  status: string;
  description: string;
  createdAt: string;
  dueDate: string;
  resolvedAt?: string | null;
  isOverdue: boolean;
  statusHistories: ClaimStatusHistoryItem[];
}

/**
 * Elemento devuelto en la lista del panel administrativo (GET /api/admin/claims).
 */
export interface AdminClaimListItem {
  id: string;
  folio: string;
  fullName: string;
  documentId: string;
  email: string;
  phone?: string | null;
  claimType: string;
  status: string;
  createdAt: string;
  dueDate: string;
  resolvedAt?: string | null;
  isOverdue: boolean;
  assignedToUserName?: string | null;
}

/**
 * Respuesta paginada devuelta por el backend para consultas administrativas.
 */
export interface PaginatedList<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

/**
 * Petición administrativa para transición de estado (PATCH /api/admin/claims/{folio}/status).
 */
export interface UpdateClaimStatusRequest {
  status: string;
  comment?: string;
}

/**
 * Respuesta devuelta tras actualizar el estado del reclamo.
 */
export interface UpdateClaimStatusResponse {
  folio: string;
  status: string;
  updatedAt: string;
}

/**
 * Estructura de error de validación RFC 7807 / RFC 9457 generada por ASP.NET Core.
 */
export interface HttpValidationProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  errors?: Record<string, string[]>;
}
