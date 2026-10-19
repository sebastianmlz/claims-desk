using ClaimsApp.Domain.Entities;
using ClaimsApp.Domain.Enums;

namespace ClaimsApp.Application.Interfaces;

/// <summary>
/// Contrato de persistencia para el acceso a datos de los reclamos.
/// Desacopla la lógica de aplicación del ORM específico (Entity Framework Core).
/// </summary>
public interface IClaimRepository
{
    Task<int> GetTotalCountAsync(CancellationToken cancellationToken = default);
    Task<Claim?> GetByFolioAsync(string folio, CancellationToken cancellationToken = default);
    Task<Claim?> GetByFolioAndEmailAsync(string folio, string email, CancellationToken cancellationToken = default);
    Task<(IReadOnlyList<Claim> Items, int TotalCount)> GetPagedAsync(
        ClaimStatusId? statusId,
        int page,
        int pageSize,
        CancellationToken cancellationToken = default);
    Task AddAsync(Claim claim, CancellationToken cancellationToken = default);
    Task UpdateAsync(Claim claim, CancellationToken cancellationToken = default);
    Task<bool> ExistsByFolioAsync(string folio, CancellationToken cancellationToken = default);
    Task<Guid?> GetDefaultAdminUserIdAsync(CancellationToken cancellationToken = default);
}
