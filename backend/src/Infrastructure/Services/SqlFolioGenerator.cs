using ClaimsApp.Application.Interfaces;
using ClaimsApp.Domain.Entities;
using ClaimsApp.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace ClaimsApp.Infrastructure.Services;

/// <summary>
/// Generador atómico de folios en SQL Server con control de concurrencia a nivel de fila (UPDLOCK, ROWLOCK).
/// Garantiza la emisión de folios únicos en formato REC-AAAA-NNNNNN incluso bajo solicitudes simultáneas.
/// </summary>
public class SqlFolioGenerator : IFolioGenerator
{
    private readonly ClaimsDbContext _context;

    public SqlFolioGenerator(ClaimsDbContext context)
    {
        _context = context;
    }

    public async Task<string> GenerateNextFolioAsync(CancellationToken cancellationToken = default)
    {
        var currentYear = DateTime.UtcNow.Year;

        // Transacción con bloqueo de fila exclusivo para evitar condiciones de carrera (Race Conditions)
        await using var transaction = await _context.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable, cancellationToken);
        try
        {
            var sequence = await _context.FolioSequences
                .FromSqlInterpolated($"SELECT Year, LastNumber, CreatedAt, UpdatedAt FROM FolioSequences WITH (UPDLOCK, ROWLOCK) WHERE Year = {currentYear}")
                .FirstOrDefaultAsync(cancellationToken);

            if (sequence == null)
            {
                sequence = new FolioSequence
                {
                    Year = currentYear,
                    LastNumber = 1,
                    CreatedAt = DateTime.UtcNow
                };
                _context.FolioSequences.Add(sequence);
                await _context.SaveChangesAsync(cancellationToken);
            }
            else
            {
                sequence.LastNumber++;
                sequence.UpdatedAt = DateTime.UtcNow;
                await _context.SaveChangesAsync(cancellationToken);
            }

            await transaction.CommitAsync(cancellationToken);

            // Formato normativo REC-AAAA-NNNNNN con 6 dígitos con ceros a la izquierda
            return $"REC-{currentYear}-{sequence.LastNumber:D6}";
        }
        catch
        {
            await transaction.RollbackAsync(cancellationToken);
            throw;
        }
    }
}
