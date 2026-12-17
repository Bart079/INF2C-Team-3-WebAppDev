using Zetsel.Api.Dtos;
using Zetsel.Api.Exceptions;
using Zetsel.Api.Models;
using Zetsel.Api.Repositories;

namespace Zetsel.Api.Services;

public class AuthService : IAuthService
{
    private readonly IUserRepository _users;
    private readonly ITokenService _tokens;

    public AuthService(IUserRepository users, ITokenService tokens)
    {
        _users = users;
        _tokens = tokens;
    }

    public async Task RegisterAsync(RegisterUserDto dto)
    {
        var existing = await _users.GetByUsernameAsync(dto.Username);
        if (existing is not null)
            throw new ConflictException("That username is taken.");

        var member = new Member
        {
            Username = dto.Username,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password)
        };
        _users.Add(member);
        await _users.SaveChangesAsync();
    }

    public async Task<AuthResponseDto> LoginAsync(LoginUserDto dto)
    {
        var member = await _users.GetByUsernameAsync(dto.Username);
        if (member is null ||
            string.IsNullOrWhiteSpace(member.PasswordHash) ||
            !BCrypt.Net.BCrypt.Verify(dto.Password, member.PasswordHash))
            throw new UnauthorizedException("Invalid username or password.");

        return new AuthResponseDto { Token = _tokens.CreateToken(member) };
    }
}
