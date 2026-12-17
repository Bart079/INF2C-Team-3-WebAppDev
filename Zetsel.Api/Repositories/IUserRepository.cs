using Zetsel.Api.Models;

namespace Zetsel.Api.Repositories;

public interface IUserRepository
    : IRepository<Member>
{
    Task<Member?> GetByUsernameAsync(string username);
}
