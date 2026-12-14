using System.ComponentModel.DataAnnotations;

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
    [Range(1, int.MaxValue, ErrorMessage = "TastingId must be greater than 0.")]
    public int TastingId { get; init; }
    [Range(1, int.MaxValue, ErrorMessage = "BeanId must be greater than 0.")]
    public int BeanId { get; init; }
    [Range(1, 20, ErrorMessage = "Position must be between 1 and 20.")]
    public int Position { get; init; }
}
public record UpdateTastingLineupDto
{
    [Range(1, int.MaxValue, ErrorMessage = "TastingId must be greater than 0.")]
    public int TastingId { get; init; }
    [Range(1, int.MaxValue, ErrorMessage = "BeanId must be greater than 0.")]
    public int BeanId { get; init; }
    [Range(1, 20, ErrorMessage = "Position must be between 1 and 20.")]
    public int Position { get; init; }
}
