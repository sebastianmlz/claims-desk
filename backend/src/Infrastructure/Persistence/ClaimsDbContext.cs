using ClaimsApp.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace ClaimsApp.Infrastructure.Persistence;

public class ClaimsDbContext : DbContext
{
    public ClaimsDbContext(DbContextOptions<ClaimsDbContext> options) : base(options)
    {
    }

    public DbSet<Role> Roles => Set<Role>();
    public DbSet<User> Users => Set<User>();
    public DbSet<ClaimType> ClaimTypes => Set<ClaimType>();
    public DbSet<ClaimStatus> ClaimStatuses => Set<ClaimStatus>();
    public DbSet<Claim> Claims => Set<Claim>();
    public DbSet<ClaimStatusHistory> ClaimStatusHistories => Set<ClaimStatusHistory>();
    public DbSet<FolioSequence> FolioSequences => Set<FolioSequence>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // 1. Roles
        modelBuilder.Entity<Role>(b =>
        {
            b.ToTable("Roles");
            b.HasKey(r => r.Id);
            b.Property(r => r.Name).HasMaxLength(50).IsRequired();
            b.HasIndex(r => r.Name).IsUnique();
            b.Property(r => r.Description).HasMaxLength(200);
        });

        // 2. Users (Personal interno)
        modelBuilder.Entity<User>(b =>
        {
            b.ToTable("Users");
            b.HasKey(u => u.Id);
            b.Property(u => u.FullName).HasMaxLength(100).IsRequired();
            b.Property(u => u.Email).HasMaxLength(150).IsRequired();
            b.HasIndex(u => u.Email).IsUnique();

            b.HasOne(u => u.Role)
                .WithMany(r => r.Users)
                .HasForeignKey(u => u.RoleId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 3. ClaimTypes (Catálogo)
        modelBuilder.Entity<ClaimType>(b =>
        {
            b.ToTable("ClaimTypes");
            b.HasKey(ct => ct.Id);
            b.Property(ct => ct.Id).ValueGeneratedNever();
            b.Property(ct => ct.Code).HasMaxLength(30).IsRequired();
            b.HasIndex(ct => ct.Code).IsUnique();
            b.Property(ct => ct.Name).HasMaxLength(100).IsRequired();
            b.Property(ct => ct.Description).HasMaxLength(250);
        });

        // 4. ClaimStatuses (Catálogo)
        modelBuilder.Entity<ClaimStatus>(b =>
        {
            b.ToTable("ClaimStatuses");
            b.HasKey(cs => cs.Id);
            b.Property(cs => cs.Id).ValueGeneratedNever();
            b.Property(cs => cs.Code).HasMaxLength(30).IsRequired();
            b.HasIndex(cs => cs.Code).IsUnique();
            b.Property(cs => cs.Name).HasMaxLength(50).IsRequired();
        });

        // 5. FolioSequences (Concurrencia de folios)
        modelBuilder.Entity<FolioSequence>(b =>
        {
            b.ToTable("FolioSequences");
            b.HasKey(fs => fs.Year);
            b.Property(fs => fs.Year).ValueGeneratedNever();
        });

        // 6. Claims (Reclamos principales)
        modelBuilder.Entity<Claim>(b =>
        {
            b.ToTable("Claims");
            b.HasKey(c => c.Id);

            b.Property(c => c.Folio).HasMaxLength(20).IsRequired();
            b.HasIndex(c => c.Folio).IsUnique();

            b.Property(c => c.FullName).HasMaxLength(100).IsRequired();
            b.Property(c => c.DocumentId).HasMaxLength(30).IsRequired();
            b.Property(c => c.Email).HasMaxLength(150).IsRequired();
            b.Property(c => c.Phone).HasMaxLength(20);
            b.Property(c => c.Description).HasMaxLength(2000).IsRequired();

            // Índice compuesto para búsqueda rápida de seguimiento
            b.HasIndex(c => new { c.Folio, c.Email });
            // Índice para filtrado rápido por estado en panel admin
            b.HasIndex(c => c.StatusId);

            b.HasOne(c => c.ClaimType)
                .WithMany(ct => ct.Claims)
                .HasForeignKey(c => c.ClaimTypeId)
                .OnDelete(DeleteBehavior.Restrict);

            b.HasOne(c => c.Status)
                .WithMany(cs => cs.Claims)
                .HasForeignKey(c => c.StatusId)
                .OnDelete(DeleteBehavior.Restrict);

            b.HasOne(c => c.AssignedToUser)
                .WithMany(u => u.AssignedClaims)
                .HasForeignKey(c => c.AssignedToUserId)
                .OnDelete(DeleteBehavior.SetNull);

            // IsOverdue es una regla de dominio dinámica, se ignora en el mapeo de tabla
            b.Ignore(c => c.IsOverdue);
        });

        // 7. ClaimStatusHistories (Auditoría de transiciones)
        modelBuilder.Entity<ClaimStatusHistory>(b =>
        {
            b.ToTable("ClaimStatusHistories");
            b.HasKey(h => h.Id);
            b.Property(h => h.Id).ValueGeneratedOnAdd();
            b.Property(h => h.Comment).HasMaxLength(1000);

            b.HasOne(h => h.Claim)
                .WithMany(c => c.StatusHistories)
                .HasForeignKey(h => h.ClaimId)
                .OnDelete(DeleteBehavior.Cascade);

            b.HasOne(h => h.FromStatus)
                .WithMany()
                .HasForeignKey(h => h.FromStatusId)
                .OnDelete(DeleteBehavior.Restrict);

            b.HasOne(h => h.ToStatus)
                .WithMany()
                .HasForeignKey(h => h.ToStatusId)
                .OnDelete(DeleteBehavior.Restrict);

            b.HasOne(h => h.ChangedByUser)
                .WithMany()
                .HasForeignKey(h => h.ChangedByUserId)
                .OnDelete(DeleteBehavior.SetNull);
        });
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        // Actualización automática de UpdatedAt en entidades modificadas
        var modifiedEntries = ChangeTracker.Entries()
            .Where(e => e.State == EntityState.Modified);

        foreach (var entry in modifiedEntries)
        {
            var prop = entry.Properties.FirstOrDefault(p => p.Metadata.Name == "UpdatedAt");
            if (prop != null)
            {
                prop.CurrentValue = DateTime.UtcNow;
            }
        }

        return base.SaveChangesAsync(cancellationToken);
    }
}
