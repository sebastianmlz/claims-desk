using ClaimsApp.Application.DTOs;
using ClaimsApp.Domain.Enums;
using FluentValidation;

namespace ClaimsApp.Application.Validators;

public class UpdateClaimStatusRequestValidator : AbstractValidator<UpdateClaimStatusRequestDto>
{
    private static readonly string[] ValidClaimStatuses =
    {
        nameof(ClaimStatusId.Recibido),
        nameof(ClaimStatusId.EnProceso),
        nameof(ClaimStatusId.Resuelto),
        nameof(ClaimStatusId.Rechazado)
    };

    public UpdateClaimStatusRequestValidator()
    {
        RuleFor(x => x.Status)
            .NotEmpty().WithMessage("El nuevo estado es obligatorio.")
            .Must(s => ValidClaimStatuses.Contains(s, StringComparer.OrdinalIgnoreCase))
            .WithMessage("El estado debe ser: Recibido, EnProceso, Resuelto o Rechazado.");

        RuleFor(x => x.Comment)
            .MaximumLength(1000).WithMessage("El comentario no puede exceder 1000 caracteres.");
    }
}
