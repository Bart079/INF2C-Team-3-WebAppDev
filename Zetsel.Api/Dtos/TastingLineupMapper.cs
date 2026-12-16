using Zetsel.Api.Models;

namespace Zetsel.Api.Dtos;

public static class TastingLineupMapper
{
    public static TastingLineupDto ToDto(TastingLineup lineup) => new()
    {
        Id = lineup.Id,
        Position = lineup.Position,
        Tasting = TastingMapper.ToReferenceDto(lineup.Tasting),
        Bean = ToBeanDto(lineup.Bean)
    };

    public static TastingLineupReferenceDto ToReferenceDto(
        TastingLineup lineup) => new()
    {
        Id = lineup.Id,
        Position = lineup.Position
    };

    public static BeanDto ToBeanDto(Bean bean) => new()
    {
        Id = bean.Id,
        Name = bean.Name,
        Roaster = bean.Roaster,
        Origin = bean.Origin,
        Roastlevel = bean.RoastLevel,
        Freshnessweeks = bean.FreshnessWeeks
    };
}
