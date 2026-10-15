using ClaimsApp.Application.DTOs;
using ClaimsApp.Domain.Enums;
using FluentValidation;

namespace ClaimsApp.Application.Validators;

public class CreateClaimRequestValidator : AbstractValidator<CreateClaimRequestDto>
{
    private static readonly string[] ValidClaimTypes =
    {
        nameof(ClaimTypeId.Producto),
        nameof(ClaimTypeId.Atencion),
        nameof(ClaimTypeId.Cobros),
        nameof(ClaimTypeId.Otro)
    };

    public CreateClaimRequestValidator()
    {
        RuleFor(x => x.FullName)
            .NotEmpty().WithMessage("El nombre completo es obligatorio.")
            .Length(3, 100).WithMessage("El nombre debe tener entre 3 y 100 caracteres.");

        RuleFor(x => x.DocumentId)
            .NotEmpty().WithMessage("El documento de identidad (CI) es obligatorio.")
            .MaximumLength(30).WithMessage("El documento de identidad no puede exceder 30 caracteres.");

        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("El correo electrónico es obligatorio.")
            .EmailAddress().WithMessage("El formato del correo electrónico no es válido.")
            .MaximumLength(150).WithMessage("El correo electrónico no puede exceder 150 caracteres.");

        RuleFor(x => x.Phone)
            .Matches(@"^\+?[0-9]{7,15}$")
            .When(x => !string.IsNullOrWhiteSpace(x.Phone))
            .WithMessage("El teléfono debe contener entre 7 y 15 dígitos numéricos.");

        RuleFor(x => x.ClaimType)
            .NotEmpty().WithMessage("El tipo de reclamo es obligatorio.")
            .Must(t => ValidClaimTypes.Contains(t, StringComparer.OrdinalIgnoreCase))
            .WithMessage("El tipo de reclamo debe ser: Producto, Atencion, Cobros u Otro.");

        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("La descripción es obligatoria.")
            .Length(20, 2000).WithMessage("La descripción debe tener entre 20 y 2000 caracteres.");
    }
}
