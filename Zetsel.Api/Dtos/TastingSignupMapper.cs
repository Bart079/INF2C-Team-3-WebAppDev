using Zetsel.Api.Models;

namespace Zetsel.Api.Dtos;

public static class TastingSignupMapper
{
    public static TastingSignupDto ToDto(
        TastingSignup signup,
        int? queuePosition = null) => new()
    {
        Id = signup.Id,
        Status = signup.Status,
        SignedUpAt = signup.SignedUpAt,
        QueuePosition = queuePosition,
        Tasting = TastingMapper.ToReferenceDto(signup.Tasting),
        Member = TastingMapper.ToMemberDto(signup.Member)
    };
}
