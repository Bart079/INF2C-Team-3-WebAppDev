using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Zetsel.Api.Dtos;

public record TastingSignupDto
{
    public int Id { get; init; }
    public string Status { get; init; } = string.Empty;
    public DateTime SignedUpAt { get; init; }
    public int? QueuePosition { get; init; }
    public TastingReferenceDto Tasting { get; init; } = null!;
    public MemberDto Member { get; init; } = null!;
}

public record CreateTastingSignupDto
{
    [Range(1, int.MaxValue, ErrorMessage = "TastingId must be greater than 0.")]
    public int TastingId { get; init; }
    [Range(1, int.MaxValue, ErrorMessage = "MemberId must be greater than 0.")]
    public int MemberId { get; init; }
}
public record UpdateTastingSignupDto
{
    [Range(1, int.MaxValue, ErrorMessage = "TastingId must be greater than 0.")]
    public int TastingId { get; init; }
    [Range(1, int.MaxValue, ErrorMessage = "MemberId must be greater than 0.")]
    public int MemberId { get; init; }
    [Required]
    [StringLength(50, ErrorMessage = "Status cannot exceed 50 characters.")]
    public string Status { get; init; } = string.Empty;
    [JsonRequired]
    public DateTime SignedUpAt { get; init; }
}