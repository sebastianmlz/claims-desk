using ClaimsApp.Domain.Entities;
using ClaimsApp.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace ClaimsApp.Infrastructure.Persistence;

public static class DbInitializer
{
    public static async Task SeedAsync(ClaimsDbContext context)
    {
        // 1. Roles
        if (!await context.Roles.AnyAsync())
        {
            var adminRole = new Role
            {
                Name = "Admin",
                Description = "Administrador del sistema con acceso total a reclamos y configuraciones."
            };

            var operatorRole = new Role
            {
                Name = "Operador",
                Description = "Personal de atención encargado de gestionar y cambiar estados de reclamos."
            };

            context.Roles.AddRange(adminRole, operatorRole);
            await context.SaveChangesAsync();
        }

        // 2. Usuarios
        if (!await context.Users.AnyAsync())
        {
            var adminRole = await context.Roles.FirstAsync(r => r.Name == "Admin");
            var operatorRole = await context.Roles.FirstAsync(r => r.Name == "Operador");

            var adminUser = new User
            {
                RoleId = adminRole.Id,
                FullName = "Administrador General",
                Email = "admin@reclamos.com",
                IsActive = true
            };

            var operatorUser = new User
            {
                RoleId = operatorRole.Id,
                FullName = "Claudia Ramos (Operadora)",
                Email = "claudia.ramos@reclamos.com",
                IsActive = true
            };

            context.Users.AddRange(adminUser, operatorUser);
            await context.SaveChangesAsync();
        }

        // 3. Catálogo ClaimTypes
        if (!await context.ClaimTypes.AnyAsync())
        {
            context.ClaimTypes.AddRange(
                new ClaimType { Id = ClaimTypeId.Producto, Code = "Producto", Name = "Problemas con Productos Financieros", Description = "Tarjetas, cuentas de ahorro, créditos, etc." },
                new ClaimType { Id = ClaimTypeId.Atencion, Code = "Atencion", Name = "Atención al Cliente y Sucursales", Description = "Trato del personal, tiempos de espera en ventanilla." },
                new ClaimType { Id = ClaimTypeId.Cobros, Code = "Cobros", Name = "Cobros y Comisiones No Reconocidas", Description = "Débitos no autorizados, intereses, comisiones indebidas." },
                new ClaimType { Id = ClaimTypeId.Otro, Code = "Otro", Name = "Otros Reclamos Generales", Description = "Cualquier otra solicitud o inconformidad." }
            );
            await context.SaveChangesAsync();
        }

        // 4. Catálogo ClaimStatuses
        if (!await context.ClaimStatuses.AnyAsync())
        {
            context.ClaimStatuses.AddRange(
                new ClaimStatus { Id = ClaimStatusId.Recibido, Code = "Recibido", Name = "Recibido", IsFinal = false, Order = 1 },
                new ClaimStatus { Id = ClaimStatusId.EnProceso, Code = "EnProceso", Name = "En Proceso", IsFinal = false, Order = 2 },
                new ClaimStatus { Id = ClaimStatusId.Resuelto, Code = "Resuelto", Name = "Resuelto", IsFinal = true, Order = 3 },
                new ClaimStatus { Id = ClaimStatusId.Rechazado, Code = "Rechazado", Name = "Rechazado", IsFinal = true, Order = 4 }
            );
            await context.SaveChangesAsync();
        }

        // 5. FolioSequences
        var currentYear = DateTime.UtcNow.Year;
        if (!await context.FolioSequences.AnyAsync(f => f.Year == currentYear))
        {
            context.FolioSequences.Add(new FolioSequence
            {
                Year = currentYear,
                LastNumber = 6
            });
            await context.SaveChangesAsync();
        }

        // 6. Claims Semilla (Al menos 6 reclamos en distintos estados, uno vencido)
        if (!await context.Claims.AnyAsync())
        {
            var operatorUser = await context.Users.FirstOrDefaultAsync(u => u.Email == "claudia.ramos@reclamos.com");
            var now = DateTime.UtcNow;

            // Reclamo 1: Cobros - Recibido (Plazo vigente)
            var claim1 = new Claim
            {
                Folio = $"REC-{currentYear}-000001",
                FullName = "María Fernández Rojas",
                DocumentId = "1234567 LP",
                Email = "maria@example.com",
                Phone = "71234567",
                ClaimTypeId = ClaimTypeId.Cobros,
                StatusId = ClaimStatusId.Recibido,
                Description = "Se me cobró una comisión por mantenimiento de cuenta que no corresponde según mi contrato de apertura.",
                CreatedAt = now.AddDays(-1),
                DueDate = now.AddDays(4),
                ResolvedAt = null
            };
            claim1.StatusHistories.Add(new ClaimStatusHistory
            {
                ClaimId = claim1.Id,
                FromStatusId = ClaimStatusId.Recibido,
                ToStatusId = ClaimStatusId.Recibido,
                Comment = "Reclamo registrado exitosamente por el cliente.",
                CreatedAt = claim1.CreatedAt
            });

            // Reclamo 2: Atención - En Proceso (Plazo vigente, asignado a operador)
            var claim2 = new Claim
            {
                Folio = $"REC-{currentYear}-000002",
                FullName = "Carlos Mendoza Justiniano",
                DocumentId = "4567890 SC",
                Email = "carlos.mendoza@example.com",
                Phone = "76543210",
                ClaimTypeId = ClaimTypeId.Atencion,
                StatusId = ClaimStatusId.EnProceso,
                AssignedToUserId = operatorUser?.Id,
                Description = "El oficial de crédito de la sucursal Equipetrol retuvo mis documentos originales sin justificación durante el trámite hipotecario.",
                CreatedAt = now.AddDays(-2),
                DueDate = now.AddDays(3),
                ResolvedAt = null
            };
            claim2.StatusHistories.Add(new ClaimStatusHistory
            {
                ClaimId = claim2.Id,
                FromStatusId = ClaimStatusId.Recibido,
                ToStatusId = ClaimStatusId.Recibido,
                Comment = "Reclamo registrado por el cliente.",
                CreatedAt = claim2.CreatedAt
            });
            claim2.StatusHistories.Add(new ClaimStatusHistory
            {
                ClaimId = claim2.Id,
                FromStatusId = ClaimStatusId.Recibido,
                ToStatusId = ClaimStatusId.EnProceso,
                ChangedByUserId = operatorUser?.Id,
                Comment = "Se inicia la investigación interna con la jefatura de la sucursal Equipetrol.",
                CreatedAt = now.AddDays(-1)
            });

            // Reclamo 3: Producto - Resuelto (Con comentario y fecha de resolución)
            var claim3 = new Claim
            {
                Folio = $"REC-{currentYear}-000003",
                FullName = "Ana Lucía Vaca Díez",
                DocumentId = "7890123 CB",
                Email = "ana.vaca@example.com",
                Phone = "78912345",
                ClaimTypeId = ClaimTypeId.Producto,
                StatusId = ClaimStatusId.Resuelto,
                AssignedToUserId = operatorUser?.Id,
                Description = "El cajero automático de la avenida Heroínas debitó 500 Bs de mi cuenta pero no dispensó el efectivo.",
                CreatedAt = now.AddDays(-3),
                DueDate = now.AddDays(2),
                ResolvedAt = now.AddHours(-4)
            };
            claim3.StatusHistories.Add(new ClaimStatusHistory
            {
                ClaimId = claim3.Id,
                FromStatusId = ClaimStatusId.Recibido,
                ToStatusId = ClaimStatusId.Recibido,
                Comment = "Reclamo registrado por el cliente.",
                CreatedAt = claim3.CreatedAt
            });
            claim3.StatusHistories.Add(new ClaimStatusHistory
            {
                ClaimId = claim3.Id,
                FromStatusId = ClaimStatusId.Recibido,
                ToStatusId = ClaimStatusId.EnProceso,
                ChangedByUserId = operatorUser?.Id,
                Comment = "Revisión del cuadre del cajero automático con el equipo de soporte técnico.",
                CreatedAt = now.AddDays(-2)
            });
            claim3.StatusHistories.Add(new ClaimStatusHistory
            {
                ClaimId = claim3.Id,
                FromStatusId = ClaimStatusId.EnProceso,
                ToStatusId = ClaimStatusId.Resuelto,
                ChangedByUserId = operatorUser?.Id,
                Comment = "Cuadre de cajero verificado favorablemente. Se abonaron los 500 Bs a la cuenta de la clienta.",
                CreatedAt = claim3.ResolvedAt.Value
            });

            // Reclamo 4: Otro - Rechazado (Con comentario obligatorio y fecha de resolución)
            var claim4 = new Claim
            {
                Folio = $"REC-{currentYear}-000004",
                FullName = "Jorge Gutiérrez Paz",
                DocumentId = "3456789 OR",
                Email = "jorge.gutierrez@example.com",
                Phone = null,
                ClaimTypeId = ClaimTypeId.Otro,
                StatusId = ClaimStatusId.Rechazado,
                Description = "Reclamo por cobro de comisiones interbancarias generadas desde otra entidad bancaria ajena a este banco.",
                CreatedAt = now.AddDays(-2),
                DueDate = now.AddDays(3),
                ResolvedAt = now.AddHours(-10)
            };
            claim4.StatusHistories.Add(new ClaimStatusHistory
            {
                ClaimId = claim4.Id,
                FromStatusId = ClaimStatusId.Recibido,
                ToStatusId = ClaimStatusId.Recibido,
                Comment = "Reclamo registrado por el cliente.",
                CreatedAt = claim4.CreatedAt
            });
            claim4.StatusHistories.Add(new ClaimStatusHistory
            {
                ClaimId = claim4.Id,
                FromStatusId = ClaimStatusId.Recibido,
                ToStatusId = ClaimStatusId.Rechazado,
                ChangedByUserId = operatorUser?.Id,
                Comment = "El reclamo fue desestimado debido a que la transacción reclamada pertenece a otra entidad financiera externa.",
                CreatedAt = claim4.ResolvedAt.Value
            });

            // Reclamo 5: Cobros - Recibido (¡VENCIDO! CreatedAt hace 14 días, DueDate hace 7 días, no resuelto)
            var claim5 = new Claim
            {
                Folio = $"REC-{currentYear}-000005",
                FullName = "Patricia Morales Soliz",
                DocumentId = "9012345 TJ",
                Email = "patricia.morales@example.com",
                Phone = "73456789",
                ClaimTypeId = ClaimTypeId.Cobros,
                StatusId = ClaimStatusId.Recibido,
                Description = "Solicité aclaración sobre el cobro duplicado de seguro de desgravamen y pasaron dos semanas sin respuesta.",
                CreatedAt = now.AddDays(-14),
                DueDate = now.AddDays(-7), // Vencido hace 7 días
                ResolvedAt = null
            };
            claim5.StatusHistories.Add(new ClaimStatusHistory
            {
                ClaimId = claim5.Id,
                FromStatusId = ClaimStatusId.Recibido,
                ToStatusId = ClaimStatusId.Recibido,
                Comment = "Reclamo registrado por el cliente.",
                CreatedAt = claim5.CreatedAt
            });

            // Reclamo 6: Atención - En Proceso (Plazo vigente)
            var claim6 = new Claim
            {
                Folio = $"REC-{currentYear}-000006",
                FullName = "Roberto Gómez Bolaños",
                DocumentId = "2345678 PT",
                Email = "roberto.gomez@example.com",
                Phone = "72345678",
                ClaimTypeId = ClaimTypeId.Atencion,
                StatusId = ClaimStatusId.EnProceso,
                AssignedToUserId = operatorUser?.Id,
                Description = "Tiempo excesivo de espera (más de 90 minutos) en plataforma de la sucursal Potosí sin disponibilidad de fichas prioritarias.",
                CreatedAt = now.AddDays(-1),
                DueDate = now.AddDays(4),
                ResolvedAt = null
            };
            claim6.StatusHistories.Add(new ClaimStatusHistory
            {
                ClaimId = claim6.Id,
                FromStatusId = ClaimStatusId.Recibido,
                ToStatusId = ClaimStatusId.Recibido,
                Comment = "Reclamo registrado por el cliente.",
                CreatedAt = claim6.CreatedAt
            });
            claim6.StatusHistories.Add(new ClaimStatusHistory
            {
                ClaimId = claim6.Id,
                FromStatusId = ClaimStatusId.Recibido,
                ToStatusId = ClaimStatusId.EnProceso,
                ChangedByUserId = operatorUser?.Id,
                Comment = "Caso remitido al departamento de operaciones para informe de flujo de atención.",
                CreatedAt = now.AddHours(-12)
            });

            context.Claims.AddRange(claim1, claim2, claim3, claim4, claim5, claim6);
            await context.SaveChangesAsync();
        }
    }
}
