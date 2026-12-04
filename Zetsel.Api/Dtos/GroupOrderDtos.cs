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
    public int TotalGrams { get; init; }
}

// Gegevens voor een nieuwe order
public record CreateGroupOrderDto
{
    public int BeanId { get; init; }
    public int StartedById { get; init; }
    public int MinimumGrams { get; init; }
    public DateOnly ClosingDate { get; init; }
}

// Gegevens voor het aanpassen van een order
public record UpdateGroupOrderDto
{
    public int MinimumGrams { get; init; }
    public DateOnly ClosingDate { get; init; }
}
