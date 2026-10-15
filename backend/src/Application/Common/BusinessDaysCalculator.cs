namespace ClaimsApp.Application.Common;

/// <summary>
/// Calculador puro para el cómputo de días hábiles normativos (SLA de 5 días hábiles).
/// Excluye sábados y domingos. Todos los cálculos se realizan en UTC.
/// </summary>
public static class BusinessDaysCalculator
{
    public const int DefaultSlaDays = 5;

    /// <summary>
    /// Suma un número determinado de días hábiles a una fecha dada.
    /// Si la fecha inicial cae en fin de semana, se ajusta al primer día hábil siguiente (lunes) antes de computar.
    /// Mantiene la hora, minuto y segundo exactos de la solicitud original.
    /// </summary>
    public static DateTime AddBusinessDays(DateTime startDateUtc, int businessDays = DefaultSlaDays)
    {
        if (businessDays < 0)
        {
            throw new ArgumentOutOfRangeException(nameof(businessDays), "Los días hábiles no pueden ser un valor negativo.");
        }

        var currentDate = startDateUtc;

        // Si la solicitud ingresó en sábado o domingo, se computa a partir del lunes siguiente
        while (currentDate.DayOfWeek == DayOfWeek.Saturday || currentDate.DayOfWeek == DayOfWeek.Sunday)
        {
            currentDate = currentDate.AddDays(1);
        }

        var daysAdded = 0;
        while (daysAdded < businessDays)
        {
            currentDate = currentDate.AddDays(1);
            if (currentDate.DayOfWeek != DayOfWeek.Saturday && currentDate.DayOfWeek != DayOfWeek.Sunday)
            {
                daysAdded++;
            }
        }

        return currentDate;
    }
}
