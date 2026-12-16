using Zetsel.Api.Models;

namespace Zetsel.Api.Dtos;

public static class TastingScoreMapper
{
    public static TastingScoreDto ToDto(TastingScore score) => new()
    {
        Id = score.Id,
        Points = score.Points,
        Remark = score.Remark,
        Lineup = TastingLineupMapper.ToReferenceDto(score.Lineup),
        Member = TastingMapper.ToMemberDto(score.Member)
    };
}
