using Zetsel.Api.Models;

namespace Zetsel.Api.Services;

public interface ITokenService
{
    string CreateToken(Member member);
}
