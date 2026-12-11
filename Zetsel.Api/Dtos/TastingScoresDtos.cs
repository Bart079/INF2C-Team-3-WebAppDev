using System.ComponentModel.DataAnnotations;

namespace Zetsel.Api.Dtos;

public record TastingScoreDto
{
    public int Id { get; init; }
    public int Points { get; init; }
    public string? Remark { get; init; }
    public TastingLineupReferenceDto Lineup { get; init; } = null!;
    public MemberDto Member { get; init; } = null!;
}

public record CreateTastingScoreDto
{
    [Range(1, int.MaxValue, ErrorMessage = "LineupId must be greater than 0.")]
    public int LineupId { get; init; }
    [Range(1, int.MaxValue, ErrorMessage = "MemberId must be greater than 0.")]
    public int MemberId { get; init; }
    [Range(1, 10, ErrorMessage = "Points must be between 1 and 10.")]
    public int Points { get; init; }
    public string? Remark { get; init; } = string.Empty;
}
public record UpdateTastingScoreDto
{
    [Range(1, int.MaxValue, ErrorMessage = "LineupId must be greater than 0.")]
    public int LineupId { get; init; }
    [Range(1, int.MaxValue, ErrorMessage = "MemberId must be greater than 0.")]
    public int MemberId { get; init; }
    [Range(1, 10, ErrorMessage = "Points must be between 1 and 10.")]
    public int Points { get; init; }
    public string? Remark { get; init; } = string.Empty;
}