namespace Zetsel.Api.Dtos;

public record TastingLineupDto
{
    public int Id { get; init; }
    public int Position { get; init; }
    public TastingReferenceDto Tasting { get; init; } = null!;
    public BeanDto Bean { get; init; } = null!;
}

public record TastingLineupReferenceDto
{
    public int Id { get; init; }
    public int Position { get; init; }
}

public record CreateTastingLineupDto
{
    public int TastingId { get; init; } 
    public int BeanId { get; init; }
    public int Position { get; init; }
}
public record UpdateTastingLineupDto
{
    public int TastingId { get; init; } 
    public int BeanId { get; init; }
    public int Position { get; init; }
}
