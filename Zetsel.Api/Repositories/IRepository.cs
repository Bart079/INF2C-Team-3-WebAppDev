using System.Linq.Expressions;
using Zetsel.Api.Models;

namespace Zetsel.Api.Repositories;

public interface IRepository<T> where T : class, IEntity
{
    Task<List<T>> GetAllAsync(
        params Expression<Func<T, object>>[] includes);

    Task<T?> GetByIdAsync(
        int id,
        params Expression<Func<T, object>>[] includes);

    Task<List<T>> FindAsync(
        Expression<Func<T, bool>> predicate,
        params Expression<Func<T, object>>[] includes);

    void Add(T entity);
    void Update(T entity);
    void Delete(T entity);

    Task<int> SaveChangesAsync();
}