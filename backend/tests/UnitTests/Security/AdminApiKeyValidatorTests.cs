using ClaimsApp.Api.Security;
using FluentAssertions;
using Xunit;

namespace ClaimsApp.UnitTests.Security;

public class AdminApiKeyValidatorTests
{
    [Fact]
    public void IsValid_WhenKeysMatch_ShouldReturnTrue()
    {
        AdminApiKeyValidator.IsValid("test-admin-key", "test-admin-key").Should().BeTrue();
    }

    [Theory]
    [InlineData("configured-key", "incorrect-key")]
    [InlineData("configured-key", "")]
    [InlineData("", "configured-key")]
    [InlineData(null, "configured-key")]
    [InlineData("configured-key", null)]
    public void IsValid_WhenEitherKeyIsMissingOrDifferent_ShouldReturnFalse(string? configured, string? supplied)
    {
        AdminApiKeyValidator.IsValid(configured, supplied).Should().BeFalse();
    }
}
