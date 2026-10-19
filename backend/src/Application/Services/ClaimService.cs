using ClaimsApp.Application.Common;
using ClaimsApp.Application.Common.Exceptions;
using ClaimsApp.Application.DTOs;
using ClaimsApp.Application.Interfaces;
using ClaimsApp.Domain.Entities;
using ClaimsApp.Domain.Enums;
using ClaimsApp.Domain.Exceptions;
using FluentValidation;
using ValidationException = ClaimsApp.Application.Common.Exceptions.ValidationException;

namespace ClaimsApp.Application.Services;

public class ClaimService : IClaimService
{
    private readonly IClaimRepository _repository;
    private readonly IFolioGenerator _folioGenerator;
    private readonly IValidator<CreateClaimRequestDto> _createValidator;
    private readonly IValidator<UpdateClaimStatusRequestDto> _updateValidator;

    public ClaimService(
        IClaimRepository repository,
        IFolioGenerator folioGenerator,
        IValidator<CreateClaimRequestDto> createValidator,
        IValidator<UpdateClaimStatusRequestDto> updateValidator)
    {
        _repository = repository;
        _folioGenerator = folioGenerator;
        _createValidator = createValidator;
        _updateValidator = updateValidator;
    }

    public Task<int> GetPublicClaimCountAsync(CancellationToken cancellationToken = default)
    {
        return _repository.GetTotalCountAsync(cancellationToken);
    }

    public async Task<CreateClaimResponseDto> CreateClaimAsync(CreateClaimRequestDto request, CancellationToken cancellationToken = default)
    {
        // 1. Validación de entrada con FluentValidation
        var validationResult = await _createValidator.ValidateAsync(request, cancellationToken);
        if (!validationResult.IsValid)
        {
            throw new ValidationException(validationResult.Errors);
        }

        // 2. Parseo tipado del tipo de reclamo
        if (!Enum.TryParse<ClaimTypeId>(request.ClaimType, true, out var claimTypeId))
        {
            throw new BusinessRuleValidationException($"El tipo de reclamo '{request.ClaimType}' no es válido.");
        }

        // 3. Generación atómica del folio anual (REC-AAAA-NNNNNN)
        var folio = await _folioGenerator.GenerateNextFolioAsync(cancellationToken);

        // 4. Cómputo normativo del plazo (5 días hábiles en UTC)
        var now = DateTime.UtcNow;
        var dueDate = BusinessDaysCalculator.AddBusinessDays(now, 5);

        // 5. Creación de la entidad Claim
        var claim = new Claim
        {
            Folio = folio,
            FullName = request.FullName.Trim(),
            DocumentId = request.DocumentId.Trim(),
            Email = request.Email.Trim().ToLowerInvariant(),
            Phone = string.IsNullOrWhiteSpace(request.Phone) ? null : request.Phone.Trim(),
            ClaimTypeId = claimTypeId,
            StatusId = ClaimStatusId.Recibido,
            Description = request.Description.Trim(),
            CreatedAt = now,
            DueDate = dueDate,
            ResolvedAt = null
        };

        // Registro inicial en el historial de trazabilidad
        claim.StatusHistories.Add(new ClaimStatusHistory
        {
            ClaimId = claim.Id,
            FromStatusId = ClaimStatusId.Recibido,
            ToStatusId = ClaimStatusId.Recibido,
            Comment = "Reclamo registrado por el cliente.",
            CreatedAt = now
        });

        await _repository.AddAsync(claim, cancellationToken);

        return new CreateClaimResponseDto
        {
            Folio = claim.Folio,
            Status = nameof(ClaimStatusId.Recibido),
            CreatedAt = claim.CreatedAt,
            DueDate = claim.DueDate
        };
    }

    public async Task<ClaimTrackingResponseDto> GetClaimTrackingAsync(string folio, string email, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(folio) || string.IsNullOrWhiteSpace(email))
        {
            throw new NotFoundException("El folio y el correo electrónico son obligatorios para consultar el reclamo.");
        }

        // Consulta defensiva con protección anti-enumeración
        var claim = await _repository.GetByFolioAndEmailAsync(folio.Trim(), email.Trim(), cancellationToken);
        if (claim == null)
        {
            // Devuelve el mismo 404 tanto si el folio no existe como si el correo no coincide
            throw new NotFoundException("No se encontró ningún reclamo que coincida con el folio y correo electrónico proporcionados.");
        }

        return new ClaimTrackingResponseDto
        {
            Folio = claim.Folio,
            FullName = claim.FullName,
            ClaimType = claim.ClaimType?.Code ?? claim.ClaimTypeId.ToString(),
            Status = claim.Status?.Code ?? claim.StatusId.ToString(),
            Description = claim.Description,
            CreatedAt = claim.CreatedAt,
            DueDate = claim.DueDate,
            ResolvedAt = claim.ResolvedAt,
            IsOverdue = claim.IsOverdue,
            StatusHistories = claim.StatusHistories
                .OrderBy(h => h.CreatedAt)
                .Select(h => new ClaimStatusHistoryDto
                {
                    FromStatus = h.FromStatus?.Code ?? h.FromStatusId.ToString(),
                    ToStatus = h.ToStatus?.Code ?? h.ToStatusId.ToString(),
                    Comment = h.Comment,
                    ChangedAt = h.CreatedAt
                })
                .ToList()
        };
    }

    public async Task<PaginatedListDto<AdminClaimListItemDto>> GetAdminClaimsAsync(string? status, int page, int pageSize, CancellationToken cancellationToken = default)
    {
        // Paginación defensiva con valores por defecto
        var currentPage = page < 1 ? 1 : page;
        var currentPageSize = pageSize is < 1 or > 100 ? 10 : pageSize;

        ClaimStatusId? statusIdFilter = null;
        if (!string.IsNullOrWhiteSpace(status))
        {
            if (Enum.TryParse<ClaimStatusId>(status.Trim(), true, out var parsedStatus))
            {
                statusIdFilter = parsedStatus;
            }
            else
            {
                throw new BusinessRuleValidationException($"El estado de filtro '{status}' no es válido.");
            }
        }

        var (items, totalCount) = await _repository.GetPagedAsync(statusIdFilter, currentPage, currentPageSize, cancellationToken);

        var dtoList = items.Select(c => new AdminClaimListItemDto
        {
            Id = c.Id,
            Folio = c.Folio,
            FullName = c.FullName,
            DocumentId = c.DocumentId,
            Email = c.Email,
            Phone = c.Phone,
            ClaimType = c.ClaimType?.Code ?? c.ClaimTypeId.ToString(),
            Status = c.Status?.Code ?? c.StatusId.ToString(),
            CreatedAt = c.CreatedAt,
            DueDate = c.DueDate,
            ResolvedAt = c.ResolvedAt,
            IsOverdue = c.IsOverdue,
            AssignedToUserName = c.AssignedToUser?.FullName
        }).ToList();

        return new PaginatedListDto<AdminClaimListItemDto>(dtoList, totalCount, currentPage, currentPageSize);
    }

    public async Task<UpdateClaimStatusResponseDto> UpdateClaimStatusAsync(string folio, UpdateClaimStatusRequestDto request, CancellationToken cancellationToken = default)
    {
        // 1. Validación de entrada
        var validationResult = await _updateValidator.ValidateAsync(request, cancellationToken);
        if (!validationResult.IsValid)
        {
            throw new ValidationException(validationResult.Errors);
        }

        // 2. Búsqueda del reclamo existente
        var claim = await _repository.GetByFolioAsync(folio.Trim(), cancellationToken);
        if (claim == null)
        {
            throw new NotFoundException($"No se encontró ningún reclamo registrado con el folio '{folio}'.");
        }

        // 3. Parseo del estado objetivo
        if (!Enum.TryParse<ClaimStatusId>(request.Status.Trim(), true, out var targetStatus))
        {
            throw new BusinessRuleValidationException($"El estado '{request.Status}' no es un estado válido.");
        }

        // 4. Aplicación de la máquina de estados y validación de comentario obligatorio
        var oldStatus = claim.StatusId;
        ClaimStatusTransitionPolicy.ValidateTransition(oldStatus, targetStatus, request.Comment);

        // 5. Identificación del operador administrativo para trazabilidad
        var adminUserId = await _repository.GetDefaultAdminUserIdAsync(cancellationToken);

        // 6. Aplicación del cambio de estado
        var now = DateTime.UtcNow;
        claim.StatusId = targetStatus;

        if (targetStatus is ClaimStatusId.Resuelto or ClaimStatusId.Rechazado)
        {
            claim.ResolvedAt = now;
        }

        // Registro de la transición en el historial de auditoría
        claim.StatusHistories.Add(new ClaimStatusHistory
        {
            ClaimId = claim.Id,
            FromStatusId = oldStatus,
            ToStatusId = targetStatus,
            ChangedByUserId = adminUserId,
            Comment = string.IsNullOrWhiteSpace(request.Comment) ? null : request.Comment.Trim(),
            CreatedAt = now
        });

        await _repository.UpdateAsync(claim, cancellationToken);

        return new UpdateClaimStatusResponseDto
        {
            Folio = claim.Folio,
            Status = targetStatus.ToString(),
            UpdatedAt = now
        };
    }
}
