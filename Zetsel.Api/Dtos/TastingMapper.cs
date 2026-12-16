using Zetsel.Api.Models;

namespace Zetsel.Api.Dtos;

public static class TastingMapper
{
    public static TastingDto ToDto(Tasting tasting) => new()
    {
        Id = tasting.Id,
        Date = tasting.Date,
        Time = tasting.Time,
        Capacity = tasting.Capacity,
        Cancelled = tasting.Cancelled,
        KeyStatus = tasting.KeyStatus,
        Host = ToMemberDto(tasting.Host)
    };

    public static TastingReferenceDto ToReferenceDto(Tasting tasting) => new()
    {
        Id = tasting.Id,
        Date = tasting.Date,
        Time = tasting.Time,
        Capacity = tasting.Capacity,
        Cancelled = tasting.Cancelled,
        KeyStatus = tasting.KeyStatus
    };

    public static MemberDto ToMemberDto(Member member) => new()
    {
        Id = member.Id,
        Username = member.Username,
        IsCommittee = member.IsCommittee
    };
}
