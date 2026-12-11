using Microsoft.EntityFrameworkCore;
using Zetsel.Api.Data;

namespace Zetsel.Api.Repositories;

public class GroupOrderClosingRepository
{
    private readonly AppDbContext _context;

    public GroupOrderClosingRepository(AppDbContext context)
    {
        _context = context;
    }

    public Task<int> CloseExpiredAsync(DateOnly today, CancellationToken cancellationToken)
    {
        return _context.GroupOrders
            .Where(order => order.Status == "Open" && order.ClosingDate < today)
            .ExecuteUpdateAsync(setters => setters.SetProperty(order => order.Status, "Closed"),
                cancellationToken);
    }
}
