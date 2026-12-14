using Zetsel.Api.Dtos;
using Zetsel.Api.Exceptions;
using Zetsel.Api.Models;
using Zetsel.Api.Repositories;

namespace Zetsel.Api.Services;

public class TastingLineupService : ITastingLineupService
{
    private readonly IRepository<TastingLineup> _lineups;
    private readonly IRepository<Tasting> _tastings;
    private readonly IRepository<Bean> _beans;
    private readonly IRepository<TastingScore> _scores;

    public TastingLineupService(
        IRepository<TastingLineup> lineups,
        IRepository<Tasting> tastings,
        IRepository<Bean> beans,
        IRepository<TastingScore> scores)
    {
        _lineups = lineups;
        _tastings = tastings;
        _beans = beans;
        _scores = scores;
    }

    public async Task<List<TastingLineupDto>> GetAllAsync()
    {
        var lineups = await _lineups.GetAllAsync(
            lineup => lineup.Tasting,
            lineup => lineup.Bean);
        return lineups.Select(ToDto).ToList();
    }

    public async Task<TastingLineupDto?> GetByIdAsync(int id)
    {
        var lineup = await _lineups.GetByIdAsync(
            id,
            lineup => lineup.Tasting,
            lineup => lineup.Bean);
        return lineup is null ? null : ToDto(lineup);
    }
    
    public async Task<TastingLineupDto> CreateAsync(CreateTastingLineupDto dto)
    {
        if (await _tastings.GetByIdAsync(dto.TastingId) is null)
            throw new BadRequestException("TastingId does not exist.");
        if (await _beans.GetByIdAsync(dto.BeanId) is null)
            throw new BadRequestException("BeanId does not exist.");

        var existing = await _lineups.FindAsync(lineup =>
            lineup.TastingId == dto.TastingId &&
            (lineup.BeanId == dto.BeanId || lineup.Position == dto.Position));
        if (existing.Count > 0)
            throw new ConflictException(
                "A bean or position already exists in this tasting lineup.");

        var lineup = new TastingLineup
        {
            TastingId = dto.TastingId,
            BeanId = dto.BeanId,
            Position = dto.Position
        };

        _lineups.Add(lineup);
        await _lineups.SaveChangesAsync();

        return await GetByIdAsync(lineup.Id)
            ?? throw new InvalidOperationException(
                $"Created tasting lineup {lineup.Id} could not be reloaded.");
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var lineup = await _lineups.GetByIdAsync(id);
        if (lineup is null) return false;

        var scores = await _scores.FindAsync(score => score.LineupId == id);
        if (scores.Count > 0)
            throw new ConflictException(
                "Cannot delete a tasting lineup with existing scores.");

        _lineups.Delete(lineup);
        await _lineups.SaveChangesAsync();

        return true;
    }

    public async Task<TastingLineupDto?> UpdateAsync(int id, UpdateTastingLineupDto dto)
    {
        var lineup = await _lineups.GetByIdAsync(id);
        if (lineup is null) return null;

        if (await _tastings.GetByIdAsync(dto.TastingId) is null)
            throw new BadRequestException("TastingId does not exist.");
        if (await _beans.GetByIdAsync(dto.BeanId) is null)
            throw new BadRequestException("BeanId does not exist.");

        var existing = await _lineups.FindAsync(candidate =>
            candidate.Id != id &&
            candidate.TastingId == dto.TastingId &&
            (candidate.BeanId == dto.BeanId || candidate.Position == dto.Position));
        if (existing.Count > 0)
            throw new ConflictException(
                "A bean or position already exists in this tasting lineup.");

        lineup.TastingId = dto.TastingId;
        lineup.BeanId = dto.BeanId;
        lineup.Position = dto.Position;
        await _lineups.SaveChangesAsync();
        return await GetByIdAsync(lineup.Id);
    }

    private static TastingLineupDto ToDto(TastingLineup lineup) => new()
    {
        Id = lineup.Id,
        Position = lineup.Position,
        Tasting = TastingService.ToReferenceDto(lineup.Tasting),
        Bean = ToBeanDto(lineup.Bean)
    };

    private static BeanDto ToBeanDto(Bean bean) => new()
    {
        Id = bean.Id,
        Name = bean.Name,
        Roaster = bean.Roaster,
        Origin = bean.Origin,
        Roastlevel = bean.RoastLevel,
        Freshnessweeks = bean.FreshnessWeeks
    };
}
