using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using Zetsel.Api.Models;

namespace Zetsel.Api.Services;

public class TokenService : ITokenService
{
    private readonly IConfiguration _configuration;

    public TokenService(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public string CreateToken(Member member)
    {
        var key = _configuration["Jwt:Key"]
            ?? throw new InvalidOperationException("Missing configuration value Jwt:Key");
        var expiryMinutes = _configuration.GetValue<int>("Jwt:ExpiryMinutes");
        var role = member.IsCommittee ? "committee" : "member";

        var claims = new List<Claim>
        {
            new("sub", member.Id.ToString()),
            new("unique_name", member.Username),
            new("role", role)
        };

        var credentials = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),
            SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(expiryMinutes),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
