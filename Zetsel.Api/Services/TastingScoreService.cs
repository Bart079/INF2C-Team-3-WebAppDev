using Zetsel.Api.Dtos;
using Zetsel.Api.Exceptions;
using Zetsel.Api.Models;
using Zetsel.Api.Repositories;

namespace Zetsel.Api.Services;

public class TastingScoreService : ITastingScoreService
{
    private readonly IRepository<TastingScore> _scores;
    private readonly IRepository<TastingLineup> _lineups;
    private readonly IRepository<Member> _members;

    public TastingScoreService(
        IRepository<TastingScore> scores,
        IRepository<TastingLineup> lineups,
        IRepository<Member> members)
    {
        _scores = scores;
        _lineups = lineups;
        _members = members;
    }

    public async Task<List<TastingScoreDto>> GetAllAsync()
    {
        var scores = await _scores.GetAllAsync(
            score => score.Lineup,
            score => score.Member);
        return scores.Select(ToDto).ToList();
    }

    public async Task<TastingScoreDto?> GetByIdAsync(int id)
    {
        var score = await _scores.GetByIdAsync(
            id,
            score => score.Lineup,
            score => score.Member);
        return score is null ? null : ToDto(score);
    }

    public async Task<TastingScoreDto> CreateAsync(CreateTastingScoreDto dto)
    {
        if (await _lineups.GetByIdAsync(dto.LineupId) is null)
            throw new BadRequestException("LineupId does not exist.");
        if (await _members.GetByIdAsync(dto.MemberId) is null)
            throw new BadRequestException("MemberId does not exist.");

        var existing = await _scores.FindAsync(score =>
            score.LineupId == dto.LineupId &&
            score.MemberId == dto.MemberId);
        if (existing.Count > 0)
            throw new ConflictException(
                "This member already scored this tasting lineup.");

        var score = new TastingScore
        {
            LineupId = dto.LineupId,
            MemberId = dto.MemberId,
            Points = dto.Points,
            Remark = dto.Remark
        };

        _scores.Add(score);
        await _scores.SaveChangesAsync();

        return await GetByIdAsync(score.Id)
            ?? throw new InvalidOperationException(
                $"Created tasting score {score.Id} could not be reloaded.");
    }


     public async Task<bool> DeleteAsync(int id)
    {
        var score = await _scores.GetByIdAsync(id);
        if (score is null) return false;

        _scores.Delete(score);
        await _scores.SaveChangesAsync();

        return true;
    }

    public async Task<TastingScoreDto?> UpdateAsync(int id, UpdateTastingScoreDto dto)
    {
        var score = await _scores.GetByIdAsync(id);
        if (score is null) return null;

        if (await _lineups.GetByIdAsync(dto.LineupId) is null)
            throw new BadRequestException("LineupId does not exist.");
        if (await _members.GetByIdAsync(dto.MemberId) is null)
            throw new BadRequestException("MemberId does not exist.");

        var existing = await _scores.FindAsync(candidate =>
            candidate.Id != id &&
            candidate.LineupId == dto.LineupId &&
            candidate.MemberId == dto.MemberId);
        if (existing.Count > 0)
            throw new ConflictException(
                "This member already scored this tasting lineup.");

        score.LineupId = dto.LineupId;
        score.MemberId = dto.MemberId;
        score.Points = dto.Points;
        score.Remark = dto.Remark;
        await _scores.SaveChangesAsync();
        return await GetByIdAsync(score.Id);
    }



    private static TastingScoreDto ToDto(TastingScore score) => new()
    {
        Id = score.Id,
        Points = score.Points,
        Remark = score.Remark,
        Lineup = ToLineupReferenceDto(score.Lineup),
        Member = TastingService.ToMemberDto(score.Member)
    };

    private static TastingLineupReferenceDto ToLineupReferenceDto(
        TastingLineup lineup) => new()
    {
        Id = lineup.Id,
        Position = lineup.Position
    };
}
