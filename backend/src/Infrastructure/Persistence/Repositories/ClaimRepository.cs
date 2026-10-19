using ClaimsApp.Application.Interfaces;
using ClaimsApp.Domain.Entities;
using ClaimsApp.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace ClaimsApp.Infrastructure.Persistence.Repositories;

/// <summary>
/// Implementación de IClaimRepository utilizando Entity Framework Core 10.
/// </summary>
public class ClaimRepository : IClaimRepository
{
    private readonly ClaimsDbContext _context;

    public ClaimRepository(ClaimsDbContext context)
    {
        _context = context;
    }

    public Task<int> GetTotalCountAsync(CancellationToken cancellationToken = default)
    {
        return _context.Claims.CountAsync(cancellationToken);
    }

    public async Task<Claim?> GetByFolioAsync(string folio, CancellationToken cancellationToken = default)
    {
        return await _context.Claims
            .Include(c => c.ClaimType)
            .Include(c => c.Status)
            .Include(c => c.AssignedToUser)
            .Include(c => c.StatusHistories.OrderBy(h => h.CreatedAt))
                .ThenInclude(h => h.FromStatus)
            .Include(c => c.StatusHistories.OrderBy(h => h.CreatedAt))
                .ThenInclude(h => h.ToStatus)
            .FirstOrDefaultAsync(c => c.Folio == folio, cancellationToken);
    }

    public async Task<Claim?> GetByFolioAndEmailAsync(string folio, string email, CancellationToken cancellationToken = default)
    {
        var normalizedEmail = email.Trim().ToLowerInvariant();

        return await _context.Claims
            .AsNoTracking()
            .Include(c => c.ClaimType)
            .Include(c => c.Status)
            .Include(c => c.StatusHistories.OrderBy(h => h.CreatedAt))
                .ThenInclude(h => h.FromStatus)
            .Include(c => c.StatusHistories.OrderBy(h => h.CreatedAt))
                .ThenInclude(h => h.ToStatus)
            .FirstOrDefaultAsync(c => c.Folio == folio && c.Email == normalizedEmail, cancellationToken);
    }

    public async Task<(IReadOnlyList<Claim> Items, int TotalCount)> GetPagedAsync(
        ClaimStatusId? statusId,
        int page,
        int pageSize,
        CancellationToken cancellationToken = default)
    {
        var query = _context.Claims.AsNoTracking();

        if (statusId.HasValue)
        {
            query = query.Where(c => c.StatusId == statusId.Value);
        }

        var totalCount = await query.CountAsync(cancellationToken);

        var items = await query
            .OrderByDescending(c => c.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Include(c => c.ClaimType)
            .Include(c => c.Status)
            .Include(c => c.AssignedToUser)
            .ToListAsync(cancellationToken);

        return (items, totalCount);
    }

    public async Task AddAsync(Claim claim, CancellationToken cancellationToken = default)
    {
        await _context.Claims.AddAsync(claim, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateAsync(Claim claim, CancellationToken cancellationToken = default)
    {
        if (_context.Entry(claim).State == EntityState.Detached)
        {
            _context.Claims.Update(claim);
        }

        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task<bool> ExistsByFolioAsync(string folio, CancellationToken cancellationToken = default)
    {
        return await _context.Claims.AnyAsync(c => c.Folio == folio, cancellationToken);
    }

    public async Task<Guid?> GetDefaultAdminUserIdAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Users
            .Where(u => u.Email == "admin@reclamos.com" && u.IsActive)
            .Select(u => (Guid?)u.Id)
            .FirstOrDefaultAsync(cancellationToken);
    }
}
