using ClaimsApp.Application.DTOs;

namespace ClaimsApp.Application.Interfaces;

/// <summary>
/// Contrato de servicio de aplicación que orquesta los casos de uso principales:
/// registro público, seguimiento con privacidad, listado administrativo con vencimientos y transiciones.
/// </summary>
public interface IClaimService
{
    Task<int> GetPublicClaimCountAsync(CancellationToken cancellationToken = default);
    Task<CreateClaimResponseDto> CreateClaimAsync(CreateClaimRequestDto request, CancellationToken cancellationToken = default);
    Task<ClaimTrackingResponseDto> GetClaimTrackingAsync(string folio, string email, CancellationToken cancellationToken = default);
    Task<PaginatedListDto<AdminClaimListItemDto>> GetAdminClaimsAsync(string? status, int page, int pageSize, CancellationToken cancellationToken = default);
    Task<UpdateClaimStatusResponseDto> UpdateClaimStatusAsync(string folio, UpdateClaimStatusRequestDto request, CancellationToken cancellationToken = default);
}
