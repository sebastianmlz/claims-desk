using ClaimsApp.Application.DTOs;
using ClaimsApp.Application.Interfaces;
using ClaimsApp.Application.Services;
using ClaimsApp.Application.Validators;
using ClaimsApp.Domain.Entities;
using ClaimsApp.Domain.Enums;
using ClaimsApp.Domain.Exceptions;
using FluentAssertions;
using NSubstitute;
using Xunit;

namespace ClaimsApp.UnitTests.Services;

public class ClaimServiceTests
{
    private readonly IClaimRepository _repository = Substitute.For<IClaimRepository>();
    private readonly IFolioGenerator _folioGenerator = Substitute.For<IFolioGenerator>();
    private readonly CreateClaimRequestValidator _createValidator = new();
    private readonly UpdateClaimStatusRequestValidator _updateValidator = new();
    private readonly ClaimService _service;

    public ClaimServiceTests()
    {
        _service = new ClaimService(_repository, _folioGenerator, _createValidator, _updateValidator);
    }

    [Fact]
    public async Task GetPublicClaimCountAsync_ShouldReturnRepositoryCount()
    {
        _repository.GetTotalCountAsync(Arg.Any<CancellationToken>()).Returns(23);

        var result = await _service.GetPublicClaimCountAsync();

        result.Should().Be(23);
        await _repository.Received(1).GetTotalCountAsync(Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task CreateClaimAsync_ValidRequest_ShouldGenerateFolioAndSave()
    {
        // Arrange
        var request = new CreateClaimRequestDto
        {
            FullName = "Carlos Mendoza",
            DocumentId = "4567890 SC",
            Email = "carlos@example.com",
            Phone = "76543210",
            ClaimType = "Cobros",
            Description = "Cobro no reconocido en mi estado de cuenta de septiembre."
        };

        _folioGenerator.GenerateNextFolioAsync(Arg.Any<CancellationToken>())
            .Returns("REC-2026-000007");

        // Act
        var response = await _service.CreateClaimAsync(request);

        // Assert
        response.Should().NotBeNull();
        response.Folio.Should().Be("REC-2026-000007");
        response.Status.Should().Be("Recibido");
        response.DueDate.Should().BeAfter(response.CreatedAt);

        await _repository.Received(1).AddAsync(
            Arg.Is<Claim>(c => c.Folio == "REC-2026-000007" && c.Email == "carlos@example.com"),
            Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task CreateClaimAsync_InvalidRequest_ShouldThrowValidationExceptionWithFieldErrors()
    {
        // Arrange: Múltiples campos con errores para validar estructura por campo
        var request = new CreateClaimRequestDto
        {
            FullName = "",
            DocumentId = "",
            Email = "invalido",
            ClaimType = "Cobros",
            Description = "Corta"
        };

        // Act
        var act = async () => await _service.CreateClaimAsync(request);

        // Assert
        var exception = await act.Should().ThrowAsync<ClaimsApp.Application.Common.Exceptions.ValidationException>();
        exception.Which.Errors.Should().ContainKey("fullName");
        exception.Which.Errors.Should().ContainKey("documentId");
        exception.Which.Errors.Should().ContainKey("email");
        exception.Which.Errors.Should().ContainKey("description");

        await _repository.DidNotReceive().AddAsync(Arg.Any<Claim>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task GetClaimTrackingAsync_ClaimExistsAndEmailMatches_ShouldReturnTrackingDetails()
    {
        // Arrange
        var claim = new Claim
        {
            Folio = "REC-2026-000001",
            FullName = "María Fernández",
            Email = "maria@example.com",
            DocumentId = "1234567 LP",
            ClaimTypeId = ClaimTypeId.Cobros,
            StatusId = ClaimStatusId.Recibido,
            Description = "Descripción válida",
            CreatedAt = DateTime.UtcNow.AddDays(-1),
            DueDate = DateTime.UtcNow.AddDays(4)
        };
        claim.StatusHistories.Add(new ClaimStatusHistory
        {
            ClaimId = claim.Id,
            FromStatusId = ClaimStatusId.Recibido,
            ToStatusId = ClaimStatusId.Recibido,
            Comment = "Reclamo registrado.",
            CreatedAt = claim.CreatedAt
        });

        _repository.GetByFolioAndEmailAsync("REC-2026-000001", "maria@example.com", Arg.Any<CancellationToken>())
            .Returns(claim);

        // Act
        var result = await _service.GetClaimTrackingAsync("REC-2026-000001", "maria@example.com");

        // Assert
        result.Should().NotBeNull();
        result.Folio.Should().Be("REC-2026-000001");
        result.StatusHistories.Should().HaveCount(1);
    }

    [Fact]
    public async Task GetClaimTrackingAsync_NotFoundOrEmailMismatch_ShouldThrowNotFoundException_AntiEnumeration()
    {
        // Arrange: Anti-enumeración: si no existe o el correo no coincide, el repositorio devuelve null
        _repository.GetByFolioAndEmailAsync("REC-2026-999999", "hacker@example.com", Arg.Any<CancellationToken>())
            .Returns((Claim?)null);

        // Act
        var act = async () => await _service.GetClaimTrackingAsync("REC-2026-999999", "hacker@example.com");

        // Assert: Lanza NotFoundException que resultará en HTTP 404
        await act.Should().ThrowAsync<NotFoundException>()
            .WithMessage("*No se encontró ningún reclamo*");
    }

    [Fact]
    public async Task UpdateClaimStatusAsync_ValidTransitionWithComment_ShouldUpdateAndRecordHistory()
    {
        // Arrange
        var claim = new Claim
        {
            Folio = "REC-2026-000002",
            StatusId = ClaimStatusId.EnProceso,
            CreatedAt = DateTime.UtcNow.AddDays(-2),
            DueDate = DateTime.UtcNow.AddDays(3)
        };

        var adminId = Guid.NewGuid();
        _repository.GetByFolioAsync("REC-2026-000002", Arg.Any<CancellationToken>())
            .Returns(claim);
        _repository.GetDefaultAdminUserIdAsync(Arg.Any<CancellationToken>())
            .Returns(adminId);

        var request = new UpdateClaimStatusRequestDto
        {
            Status = "Resuelto",
            Comment = "Se verificó la transacción y se reintegró el dinero."
        };

        // Act
        var result = await _service.UpdateClaimStatusAsync("REC-2026-000002", request);

        // Assert
        result.Status.Should().Be("Resuelto");
        claim.StatusId.Should().Be(ClaimStatusId.Resuelto);
        claim.ResolvedAt.Should().NotBeNull();
        claim.StatusHistories.Should().Contain(h => h.ToStatusId == ClaimStatusId.Resuelto && h.ChangedByUserId == adminId);

        await _repository.Received(1).UpdateAsync(claim, Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task UpdateClaimStatusAsync_InvalidTransition_ShouldThrowInvalidStatusTransitionException()
    {
        // Arrange: Intentar pasar de Recibido a Resuelto directamente sin pasar por EnProceso
        var claim = new Claim
        {
            Folio = "REC-2026-000001",
            StatusId = ClaimStatusId.Recibido
        };

        _repository.GetByFolioAsync("REC-2026-000001", Arg.Any<CancellationToken>())
            .Returns(claim);

        var request = new UpdateClaimStatusRequestDto
        {
            Status = "Resuelto",
            Comment = "Resolución directa no permitida"
        };

        // Act
        var act = async () => await _service.UpdateClaimStatusAsync("REC-2026-000001", request);

        // Assert: Lanza 409
        await act.Should().ThrowAsync<InvalidStatusTransitionException>();
        await _repository.DidNotReceive().UpdateAsync(Arg.Any<Claim>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task UpdateClaimStatusAsync_MissingCommentWhenResolving_ShouldThrowBusinessRuleValidationException()
    {
        // Arrange
        var claim = new Claim
        {
            Folio = "REC-2026-000002",
            StatusId = ClaimStatusId.EnProceso
        };

        _repository.GetByFolioAsync("REC-2026-000002", Arg.Any<CancellationToken>())
            .Returns(claim);

        var request = new UpdateClaimStatusRequestDto
        {
            Status = "Resuelto",
            Comment = "   " // Espacios en blanco
        };

        // Act
        var act = async () => await _service.UpdateClaimStatusAsync("REC-2026-000002", request);

        // Assert: Lanza 422
        await act.Should().ThrowAsync<BusinessRuleValidationException>()
            .WithMessage("*es obligatorio proporcionar un comentario explicativo*");
    }
}
