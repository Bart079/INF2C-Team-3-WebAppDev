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
    public int TastingId { get; init; } 
    public int MemberId { get; init; }
}
public record UpdateTastingSignupDto
{
    public int TastingId { get; init; } 
    public int MemberId { get; init; }
    public string Status { get; init; } = string.Empty;
    public DateTime SignedUpAt { get; init; }
}