"use client";

import { useState, useEffect, useCallback } from "react";
import { fetchAdminClaims, trackClaim, ApiError } from "@/services/claimsApi";
import { AdminClaimListItem, ClaimTrackingResponse } from "@/types/claim";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminStatusFilter } from "@/components/admin/AdminStatusFilter";
import { AdminClaimsTable } from "@/components/admin/AdminClaimsTable";
import { AdminClaimModal } from "@/components/admin/AdminClaimModal";
import { AdminLoginCard } from "@/components/admin/AdminLoginCard";

export default function AdminPage() {
  const [accessToken, setAccessToken] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [claims, setClaims] = useState<AdminClaimListItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Modal de Detalle y Cambio de Estado
  const [selectedClaim, setSelectedClaim] = useState<AdminClaimListItem | null>(null);
  const [claimTracking, setClaimTracking] = useState<ClaimTrackingResponse | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // Cargar reclamos de la API si está autenticado
  const loadClaims = useCallback(async () => {
    if (!accessToken || !isAuthenticated) {
      return;
    }

    setIsLoading(true);
    setAuthError(null);

    try {
      const response = await fetchAdminClaims(
        accessToken,
        selectedStatus,
        page,
        pageSize
      );
      setClaims(response.items || []);
      setTotalPages(response.totalPages || 1);
      setTotalCount(response.totalCount || 0);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          setAuthError("Sesión JWT expirada o no autorizada (401). Ingrese nuevamente.");
          setIsAuthenticated(false);
        } else {
          setAuthError(err.message || "Error al obtener reclamos.");
        }
      } else {
        setAuthError(
          "No se pudo conectar con el servidor backend en http://localhost:5000"
        );
      }
      setClaims([]);
      setTotalCount(0);
    } finally {
      setIsLoading(false);
    }
  }, [accessToken, isAuthenticated, selectedStatus, page, pageSize]);

  // Cargar datos diferidos cuando cambia el filtro o la página
  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = setTimeout(() => {
      loadClaims();
    }, 0);
    return () => clearTimeout(timer);
  }, [isAuthenticated, loadClaims]);

  // Manejar autenticación exitosa desde AdminLoginCard
  const handleAuthenticated = (token: string) => {
    setAccessToken(token);
    setIsAuthenticated(true);
    setPage(1);
  };

  const handleLogout = () => {
    setAccessToken("");
    setIsAuthenticated(false);
    setClaims([]);
    setSelectedClaim(null);
  };

  const fetchClaimDetail = async (claim: AdminClaimListItem) => {
    setIsLoadingDetail(true);
    setDetailError(null);

    try {
      const tracking = await trackClaim(claim.folio, claim.email);
      setClaimTracking(tracking);
    } catch (err: unknown) {
      setClaimTracking(null);
      setDetailError(
        err instanceof Error
          ? err.message
          : "No se pudo cargar el detalle e historial del reclamo."
      );
    } finally {
      setIsLoadingDetail(false);
    }
  };

  // Abrir modal con detalle completo e historial
  const handleOpenModal = (claim: AdminClaimListItem) => {
    setSelectedClaim(claim);
    fetchClaimDetail(claim);
  };

  const handleCloseModal = () => {
    setSelectedClaim(null);
    setClaimTracking(null);
    setDetailError(null);
  };

  const handleStatusUpdated = (updatedClaim: AdminClaimListItem) => {
    setSelectedClaim(updatedClaim);
    trackClaim(updatedClaim.folio, updatedClaim.email)
      .then((t) => setClaimTracking(t))
      .catch(() => {});
    loadClaims();
  };

  // Si no está autenticado, renderizar la pantalla de bloqueo y acceso
  if (!isAuthenticated) {
    return <AdminLoginCard onAuthenticated={handleAuthenticated} />;
  }

  // Si está autenticado, mostrar el panel de control completo
  return (
    <div className="py-6 sm:py-10 px-2 sm:px-4 md:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      {/* Cabecera y acciones de sesión */}
      <AdminHeader
        onRefresh={loadClaims}
        onLogout={handleLogout}
        isLoading={isLoading}
        authError={authError}
      />

      {/* Filtros por Estado */}
      <AdminStatusFilter
        selectedStatus={selectedStatus}
        onSelectStatus={(status) => {
          setSelectedStatus(status);
          setPage(1);
        }}
        totalCount={totalCount}
      />

      {/* Tabla Paginada de Reclamos */}
      <AdminClaimsTable
        claims={claims}
        isLoading={isLoading}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        onSelectClaim={handleOpenModal}
      />

      {/* Modal de Gestión y Auditoría */}
      {selectedClaim && (
        <AdminClaimModal
          claim={selectedClaim}
          tracking={claimTracking}
          isLoadingDetail={isLoadingDetail}
          detailError={detailError}
          onRetryDetail={() => fetchClaimDetail(selectedClaim)}
          accessToken={accessToken}
          onClose={handleCloseModal}
          onStatusUpdated={handleStatusUpdated}
        />
      )}
    </div>
  );
}
