using ClaimsApp.Application.DTOs;
using ClaimsApp.Application.Validators;
using FluentAssertions;
using Xunit;

namespace ClaimsApp.UnitTests.Validators;

public class CreateClaimRequestValidatorTests
{
    private readonly CreateClaimRequestValidator _validator = new();

    private CreateClaimRequestDto CreateValidDto() => new()
    {
        FullName = "María Fernández Rojas",
        DocumentId = "1234567 LP",
        Email = "maria@example.com",
        Phone = "71234567",
        ClaimType = "Cobros",
        Description = "Se me cobró una comisión que no corresponde según mi contrato de cuenta."
    };

    [Fact]
    public void Validate_ValidRequest_ShouldNotHaveErrors()
    {
        var dto = CreateValidDto();
        var result = _validator.Validate(dto);

        result.IsValid.Should().BeTrue();
        result.Errors.Should().BeEmpty();
    }

    [Theory]
    [InlineData("")]
    [InlineData("Ab")] // Menos de 3 caracteres
    public void Validate_FullNameTooShortOrEmpty_ShouldFail(string fullName)
    {
        var dto = CreateValidDto();
        dto.FullName = fullName;

        var result = _validator.Validate(dto);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.PropertyName == nameof(CreateClaimRequestDto.FullName));
    }

    [Fact]
    public void Validate_FullNameExceeds100Chars_ShouldFail()
    {
        var dto = CreateValidDto();
        dto.FullName = new string('A', 101);

        var result = _validator.Validate(dto);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.PropertyName == nameof(CreateClaimRequestDto.FullName));
    }

    [Theory]
    [InlineData("")]
    [InlineData(null)]
    public void Validate_EmptyDocumentId_ShouldFail(string? documentId)
    {
        var dto = CreateValidDto();
        dto.DocumentId = documentId!;

        var result = _validator.Validate(dto);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.PropertyName == nameof(CreateClaimRequestDto.DocumentId));
    }

    [Theory]
    [InlineData("correo-invalido")]
    [InlineData("sin-arroba.com")]
    [InlineData("@dominio.com")]
    public void Validate_InvalidEmail_ShouldFail(string email)
    {
        var dto = CreateValidDto();
        dto.Email = email;

        var result = _validator.Validate(dto);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.PropertyName == nameof(CreateClaimRequestDto.Email));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public void Validate_PhoneOptional_ShouldPassWhenNullOrEmpty(string? phone)
    {
        var dto = CreateValidDto();
        dto.Phone = phone;

        var result = _validator.Validate(dto);

        result.IsValid.Should().BeTrue();
    }

    [Theory]
    [InlineData("12345")] // Menos de 7 dígitos
    [InlineData("1234567890123456")] // Más de 15 dígitos
    [InlineData("7123abcd")] // Letras
    public void Validate_InvalidPhoneFormat_ShouldFail(string phone)
    {
        var dto = CreateValidDto();
        dto.Phone = phone;

        var result = _validator.Validate(dto);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.PropertyName == nameof(CreateClaimRequestDto.Phone));
    }

    [Theory]
    [InlineData("Producto")]
    [InlineData("Atencion")]
    [InlineData("Cobros")]
    [InlineData("Otro")]
    [InlineData("cobros")] // Case-insensitive
    public void Validate_ValidClaimTypes_ShouldPass(string claimType)
    {
        var dto = CreateValidDto();
        dto.ClaimType = claimType;

        var result = _validator.Validate(dto);

        result.IsValid.Should().BeTrue();
    }

    [Theory]
    [InlineData("Inexistente")]
    [InlineData("Tarjetas")]
    [InlineData("")]
    public void Validate_InvalidClaimType_ShouldFail(string claimType)
    {
        var dto = CreateValidDto();
        dto.ClaimType = claimType;

        var result = _validator.Validate(dto);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.PropertyName == nameof(CreateClaimRequestDto.ClaimType));
    }

    [Fact]
    public void Validate_DescriptionLessThan20Chars_ShouldFail()
    {
        var dto = CreateValidDto();
        dto.Description = "Muy corto"; // 9 caracteres

        var result = _validator.Validate(dto);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.PropertyName == nameof(CreateClaimRequestDto.Description));
    }

    [Fact]
    public void Validate_DescriptionExceeds2000Chars_ShouldFail()
    {
        var dto = CreateValidDto();
        dto.Description = new string('X', 2001);

        var result = _validator.Validate(dto);

        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e => e.PropertyName == nameof(CreateClaimRequestDto.Description));
    }
}
