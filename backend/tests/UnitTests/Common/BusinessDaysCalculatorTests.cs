using ClaimsApp.Application.Common;
using FluentAssertions;
using Xunit;

namespace ClaimsApp.UnitTests.Common;

public class BusinessDaysCalculatorTests
{
    [Fact]
    public void AddBusinessDays_StartingMonday_ShouldExpireFollowingMonday()
    {
        // Arrange: Lunes 12 de Octubre de 2026 a las 10:30 UTC
        var monday = new DateTime(2026, 10, 12, 10, 30, 0, DateTimeKind.Utc);

        // Act: Sumar 5 días hábiles (martes, miércoles, jueves, viernes, lunes)
        var dueDate = BusinessDaysCalculator.AddBusinessDays(monday, 5);

        // Assert: Debe vencer el lunes 19 de Octubre a las 10:30 UTC exactas
        dueDate.Should().Be(new DateTime(2026, 10, 19, 10, 30, 0, DateTimeKind.Utc));
        dueDate.DayOfWeek.Should().Be(DayOfWeek.Monday);
    }

    [Fact]
    public void AddBusinessDays_StartingFriday_ShouldExpireFollowingFriday()
    {
        // Arrange: Viernes 16 de Octubre de 2026 a las 16:45 UTC
        var friday = new DateTime(2026, 10, 16, 16, 45, 0, DateTimeKind.Utc);

        // Act: Sumar 5 días hábiles (lunes, martes, miércoles, jueves, viernes)
        var dueDate = BusinessDaysCalculator.AddBusinessDays(friday, 5);

        // Assert: Debe vencer el viernes 23 de Octubre a las 16:45 UTC
        dueDate.Should().Be(new DateTime(2026, 10, 23, 16, 45, 0, DateTimeKind.Utc));
        dueDate.DayOfWeek.Should().Be(DayOfWeek.Friday);
    }

    [Fact]
    public void AddBusinessDays_StartingWednesday_ShouldExpireFollowingWednesday()
    {
        // Arrange: Miércoles 14 de Octubre de 2026 a las 09:00 UTC
        var wednesday = new DateTime(2026, 10, 14, 9, 0, 0, DateTimeKind.Utc);

        // Act: Sumar 5 días hábiles (jueves, viernes, lunes, martes, miércoles)
        var dueDate = BusinessDaysCalculator.AddBusinessDays(wednesday, 5);

        // Assert: Debe vencer el miércoles 21 de Octubre a las 09:00 UTC
        dueDate.Should().Be(new DateTime(2026, 10, 21, 9, 0, 0, DateTimeKind.Utc));
        dueDate.DayOfWeek.Should().Be(DayOfWeek.Wednesday);
    }

    [Fact]
    public void AddBusinessDays_StartingOnSaturday_ShouldStartFromMondayAndExpireNextMonday()
    {
        // Arrange: Sábado 17 de Octubre de 2026 a las 14:00 UTC (ingreso en fin de semana)
        var saturday = new DateTime(2026, 10, 17, 14, 0, 0, DateTimeKind.Utc);

        // Act: Sumar 5 días hábiles
        var dueDate = BusinessDaysCalculator.AddBusinessDays(saturday, 5);

        // Assert: Se computa desde el lunes 19 y vence el lunes 26 a las 14:00 UTC
        dueDate.Should().Be(new DateTime(2026, 10, 26, 14, 0, 0, DateTimeKind.Utc));
        dueDate.DayOfWeek.Should().Be(DayOfWeek.Monday);
    }

    [Fact]
    public void AddBusinessDays_StartingOnSunday_ShouldStartFromMondayAndExpireNextMonday()
    {
        // Arrange: Domingo 18 de Octubre de 2026 a las 20:15 UTC
        var sunday = new DateTime(2026, 10, 18, 20, 15, 0, DateTimeKind.Utc);

        // Act: Sumar 5 días hábiles
        var dueDate = BusinessDaysCalculator.AddBusinessDays(sunday, 5);

        // Assert: Vence el lunes 26 a las 20:15 UTC
        dueDate.Should().Be(new DateTime(2026, 10, 26, 20, 15, 0, DateTimeKind.Utc));
        dueDate.DayOfWeek.Should().Be(DayOfWeek.Monday);
    }

    [Fact]
    public void AddBusinessDays_NegativeDays_ShouldThrowArgumentOutOfRangeException()
    {
        // Arrange
        var date = DateTime.UtcNow;

        // Act
        var act = () => BusinessDaysCalculator.AddBusinessDays(date, -1);

        // Assert
        act.Should().Throw<ArgumentOutOfRangeException>()
            .WithMessage("*Los días hábiles no pueden ser un valor negativo.*");
    }

    [Fact]
    public void AddBusinessDays_ZeroDays_ShouldReturnSameDateIfWeekday()
    {
        // Arrange: Martes a las 11:00 UTC
        var tuesday = new DateTime(2026, 10, 13, 11, 0, 0, DateTimeKind.Utc);

        // Act
        var dueDate = BusinessDaysCalculator.AddBusinessDays(tuesday, 0);

        // Assert
        dueDate.Should().Be(tuesday);
    }
}
