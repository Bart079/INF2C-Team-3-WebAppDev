using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Zetsel.Api.Dtos;

// Gegevens die de API terugstuurt
public record GroupOrderDto
{
    public int Id { get; init; }
    public int BeanId { get; init; }
    public int StartedById { get; init; }
    public BeanDto Bean { get; init; } = null!;
    public MemberDto StartedBy { get; init; } = null!;
    public List<OrderShareDto> OrderShares { get; init; } = [];
    public int MinimumGrams { get; init; }
    public DateOnly ClosingDate { get; init; }
    public string Status { get; init; } = string.Empty;
    public long TotalGrams { get; init; }
}

// Gegevens voor een nieuwe order
[JsonNumberHandling(JsonNumberHandling.Strict)]
public record CreateGroupOrderDto
{
    [Range(1, int.MaxValue, ErrorMessage = "BeanId must be greater than 0.")]
    public int BeanId { get; init; }
    [Range(1, int.MaxValue, ErrorMessage = "StartedById must be greater than 0.")]
    public int StartedById { get; init; }
    [Range(1, int.MaxValue, ErrorMessage = "MinimumGrams must be greater than 0.")]
    public int MinimumGrams { get; init; }
    [JsonRequired]
    public DateOnly ClosingDate { get; init; }
}

// Gegevens voor het aanpassen van een order
[JsonNumberHandling(JsonNumberHandling.Strict)]
public record UpdateGroupOrderDto
{
    [Range(1, int.MaxValue, ErrorMessage = "MinimumGrams must be greater than 0.")]
    public int MinimumGrams { get; init; }
    [JsonRequired]
    public DateOnly ClosingDate { get; init; }
}
