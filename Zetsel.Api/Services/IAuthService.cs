using Zetsel.Api.Dtos;

namespace Zetsel.Api.Services;

public interface IAuthService
{
    Task RegisterAsync(RegisterUserDto dto);
    Task<AuthResponseDto> LoginAsync(LoginUserDto dto);
}
