using ClaimsApp.Application.Common;
using ClaimsApp.Domain.Enums;
using ClaimsApp.Domain.Exceptions;
using FluentAssertions;
using Xunit;

namespace ClaimsApp.UnitTests.Common;

public class ClaimStatusTransitionPolicyTests
{
    // ==========================================
    // 1. Transiciones Válidas y Permitidas
    // ==========================================

    [Fact]
    public void ValidateTransition_RecibidoToEnProceso_WithoutComment_ShouldSucceed()
    {
        // Act & Assert
        var act = () => ClaimStatusTransitionPolicy.ValidateTransition(
            ClaimStatusId.Recibido, 
            ClaimStatusId.EnProceso, 
            comment: null);

        act.Should().NotThrow();
    }

    [Fact]
    public void ValidateTransition_EnProcesoToResuelto_WithComment_ShouldSucceed()
    {
        // Act & Assert
        var act = () => ClaimStatusTransitionPolicy.ValidateTransition(
            ClaimStatusId.EnProceso, 
            ClaimStatusId.Resuelto, 
            comment: "Se verificó la operación y se devolvieron los fondos.");

        act.Should().NotThrow();
    }

    [Fact]
    public void ValidateTransition_EnProcesoToRechazado_WithComment_ShouldSucceed()
    {
        // Act & Assert
        var act = () => ClaimStatusTransitionPolicy.ValidateTransition(
            ClaimStatusId.EnProceso, 
            ClaimStatusId.Rechazado, 
            comment: "El reclamo carece de sustento documental tras evaluación.");

        act.Should().NotThrow();
    }

    [Fact]
    public void ValidateTransition_RecibidoToRechazado_WithComment_ShouldSucceed()
    {
        // Act & Assert: Rechazo directo desde Recibido permitido por normativa
        var act = () => ClaimStatusTransitionPolicy.ValidateTransition(
            ClaimStatusId.Recibido, 
            ClaimStatusId.Rechazado, 
            comment: "Reclamo rechazado de plano por corresponder a otra entidad.");

        act.Should().NotThrow();
    }

    // ==========================================
    // 2. Transiciones Inválidas (HTTP 409 Conflict)
    // ==========================================

    [Fact]
    public void ValidateTransition_RecibidoToResuelto_ShouldThrowInvalidStatusTransitionException()
    {
        // Act: No se puede resolver directamente sin pasar por EnProceso
        var act = () => ClaimStatusTransitionPolicy.ValidateTransition(
            ClaimStatusId.Recibido, 
            ClaimStatusId.Resuelto, 
            comment: "Resolución directa");

        // Assert
        act.Should().Throw<InvalidStatusTransitionException>()
            .Where(ex => ex.FromStatus == ClaimStatusId.Recibido && ex.ToStatus == ClaimStatusId.Resuelto);
    }

    [Theory]
    [InlineData(ClaimStatusId.Resuelto, ClaimStatusId.EnProceso)]
    [InlineData(ClaimStatusId.Resuelto, ClaimStatusId.Recibido)]
    [InlineData(ClaimStatusId.Resuelto, ClaimStatusId.Rechazado)]
    public void ValidateTransition_FromResueltoToAnyStatus_ShouldThrowInvalidStatusTransitionException(
        ClaimStatusId fromStatus, ClaimStatusId toStatus)
    {
        // Act: Un reclamo Resuelto es estado terminal, no puede reabrirse ni mutar
        var act = () => ClaimStatusTransitionPolicy.ValidateTransition(fromStatus, toStatus, "Intento");

        // Assert
        act.Should().Throw<InvalidStatusTransitionException>();
    }

    [Theory]
    [InlineData(ClaimStatusId.Rechazado, ClaimStatusId.EnProceso)]
    [InlineData(ClaimStatusId.Rechazado, ClaimStatusId.Recibido)]
    [InlineData(ClaimStatusId.Rechazado, ClaimStatusId.Resuelto)]
    public void ValidateTransition_FromRechazadoToAnyStatus_ShouldThrowInvalidStatusTransitionException(
        ClaimStatusId fromStatus, ClaimStatusId toStatus)
    {
        // Act: Un reclamo Rechazado es estado terminal
        var act = () => ClaimStatusTransitionPolicy.ValidateTransition(fromStatus, toStatus, "Intento");

        // Assert
        act.Should().Throw<InvalidStatusTransitionException>();
    }

    [Fact]
    public void ValidateTransition_EnProcesoToRecibido_ShouldThrowInvalidStatusTransitionException()
    {
        // Act: No se puede retroceder de estado
        var act = () => ClaimStatusTransitionPolicy.ValidateTransition(
            ClaimStatusId.EnProceso, 
            ClaimStatusId.Recibido, 
            comment: null);

        // Assert
        act.Should().Throw<InvalidStatusTransitionException>();
    }

    [Fact]
    public void ValidateTransition_SameState_ShouldThrowInvalidStatusTransitionException()
    {
        // Act: Mismo estado a mismo estado no es una transición válida
        var act = () => ClaimStatusTransitionPolicy.ValidateTransition(
            ClaimStatusId.EnProceso, 
            ClaimStatusId.EnProceso, 
            comment: "Mismo estado");

        // Assert
        act.Should().Throw<InvalidStatusTransitionException>();
    }

    // ==========================================
    // 3. Validación de Comentario Obligatorio (HTTP 422)
    // ==========================================

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public void ValidateTransition_EnProcesoToResuelto_WithoutComment_ShouldThrowBusinessRuleValidationException(string? invalidComment)
    {
        // Act & Assert
        var act = () => ClaimStatusTransitionPolicy.ValidateTransition(
            ClaimStatusId.EnProceso, 
            ClaimStatusId.Resuelto, 
            invalidComment);

        act.Should().Throw<BusinessRuleValidationException>()
            .WithMessage("*es obligatorio proporcionar un comentario explicativo*");
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public void ValidateTransition_EnProcesoToRechazado_WithoutComment_ShouldThrowBusinessRuleValidationException(string? invalidComment)
    {
        // Act & Assert
        var act = () => ClaimStatusTransitionPolicy.ValidateTransition(
            ClaimStatusId.EnProceso, 
            ClaimStatusId.Rechazado, 
            invalidComment);

        act.Should().Throw<BusinessRuleValidationException>()
            .WithMessage("*es obligatorio proporcionar un comentario explicativo*");
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public void ValidateTransition_RecibidoToRechazado_WithoutComment_ShouldThrowBusinessRuleValidationException(string? invalidComment)
    {
        // Act & Assert
        var act = () => ClaimStatusTransitionPolicy.ValidateTransition(
            ClaimStatusId.Recibido, 
            ClaimStatusId.Rechazado, 
            invalidComment);

        act.Should().Throw<BusinessRuleValidationException>()
            .WithMessage("*es obligatorio proporcionar un comentario explicativo*");
    }
}
