using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Zetsel.Api.Dtos;

// Gegevens die de API terugstuurt
public record OrderShareDto
{
    public int Id { get; init; }
    public int OrderId { get; init; }
    public int MemberId { get; init; }
    public MemberDto Member { get; init; } = null!;
    public int Grams { get; init; }
}

// Gegevens voor een nieuw share
[JsonNumberHandling(JsonNumberHandling.Strict)]
public record CreateOrderShareDto
{
    [Range(1, int.MaxValue, ErrorMessage = "OrderId must be greater than 0.")]
    public int OrderId { get; init; }
    [Range(1, int.MaxValue, ErrorMessage = "MemberId must be greater than 0.")]
    public int MemberId { get; init; }
    [Range(1, int.MaxValue, ErrorMessage = "Grams must be greater than 0.")]
    public int Grams { get; init; }
}

// Gegevens voor het aanpassen van een share
[JsonNumberHandling(JsonNumberHandling.Strict)]
public record UpdateOrderShareDto
{
    [Range(1, int.MaxValue, ErrorMessage = "Grams must be greater than 0.")]
    public int Grams { get; init; }
}
