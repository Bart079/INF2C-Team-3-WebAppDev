using Zetsel.Api.Data;
using Zetsel.Api.Models;

namespace Zetsel.Api.Repositories;

public class UserRepository : Repository<Member>, IUserRepository
{
    public UserRepository(AppDbContext context) : base(context) { }

    public async Task<Member?> GetByUsernameAsync(string username)
        => (await FindAsync(member => member.Username == username))
            .FirstOrDefault();
}
