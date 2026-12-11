using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Zetsel.Api.Dtos;

public record TastingDto
{
    public int Id { get; init; }
    public DateOnly Date { get; init; }
    public TimeOnly Time { get; init; }
    public int Capacity { get; init; }
    public bool Cancelled { get; init; }
    public string KeyStatus { get; init; } = string.Empty;
    public MemberDto Host { get; init; } = null!;
}

public record TastingReferenceDto
{
    public int Id { get; init; }
    public DateOnly Date { get; init; }
    public TimeOnly Time { get; init; }
    public int Capacity { get; init; }
    public bool Cancelled { get; init; }
    public string KeyStatus { get; init; } = string.Empty;
}

public record CreateTastingDto
{
    [Range(1, int.MaxValue, ErrorMessage = "HostId must be greater than 0.")]
    public int HostId { get; init; }
    [JsonRequired]
    public DateOnly Date { get; init; }
    [JsonRequired]
    public TimeOnly Time { get; init; }
    [Range(1, int.MaxValue, ErrorMessage = "Capacity must be greater than 0.")]
    public int Capacity { get; init; }
    public bool Cancelled { get; init; }
    [Required]
    [RegularExpression("^(available|unavailable|awaiting)$",
        ErrorMessage = "KeyStatus must be available, unavailable or awaiting.")]
    public string KeyStatus { get; init; } = string.Empty;
}

public record UpdateTastingDto
{
    [Range(1, int.MaxValue, ErrorMessage = "HostId must be greater than 0.")]
    public int HostId { get; init; }
    [JsonRequired]
    public DateOnly Date { get; init; }
    [JsonRequired]
    public TimeOnly Time { get; init; }
    [Range(1, int.MaxValue, ErrorMessage = "Capacity must be greater than 0.")]
    public int Capacity { get; init; }
    public bool Cancelled { get; init; }
    [Required]
    [RegularExpression("^(available|unavailable|awaiting)$",
        ErrorMessage = "KeyStatus must be available, unavailable or awaiting.")]
    public string KeyStatus { get; init; } = string.Empty;
}