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
    private readonly IRepository<TastingSignup> _signups;
    private readonly IRepository<Tasting> _tastings;

    public TastingScoreService(
        IRepository<TastingScore> scores,
        IRepository<TastingLineup> lineups,
        IRepository<Member> members,
        IRepository<TastingSignup> signups,
        IRepository<Tasting> tastings)
    {
        _scores = scores;
        _lineups = lineups;
        _members = members;
        _signups = signups;
        _tastings = tastings;
    }

    public async Task<List<TastingScoreDto>> GetAllAsync()
    {
        var scores = await _scores.GetAllAsync(
            score => score.Lineup,
            score => score.Member);
        return scores.Select(TastingScoreMapper.ToDto).ToList();
    }

    public async Task<TastingScoreDto?> GetByIdAsync(int id)
    {
        var score = await _scores.GetByIdAsync(
            id,
            score => score.Lineup,
            score => score.Member);
        return score is null ? null : TastingScoreMapper.ToDto(score);
    }

    public async Task<List<TastingScoreAverageDto>?> GetAveragesForTastingAsync(
        int tastingId)
    {
        var tasting = await _tastings.GetByIdAsync(tastingId);
        if (tasting is null)
            return null;

        var lineups = await _lineups.FindAsync(
            lineup => lineup.TastingId == tastingId,
            lineup => lineup.Bean);
        var scores = await _scores.GetAllAsync();

        return lineups
            .OrderBy(lineup => lineup.Position)
            .Select(lineup =>
            {
                var lineupScores = scores
                    .Where(score => score.LineupId == lineup.Id)
                    .ToList();

                return new TastingScoreAverageDto
                {
                    TastingDate = tasting.Date,
                    LineupId = lineup.Id,
                    Position = lineup.Position,
                    BeanId = lineup.BeanId,
                    BeanName = lineup.Bean.Name,
                    AveragePoints = lineupScores.Count == 0
                        ? null
                        : Math.Round(
                            lineupScores.Average(score => (decimal)score.Points),
                            2,
                            MidpointRounding.AwayFromZero),
                    ScoreCount = lineupScores.Count
                };
            })
            .ToList();
    }

    public async Task<TastingScoreDto> CreateAsync(CreateTastingScoreDto dto)
    {
        var lineup = await GetRequiredLineupAsync(dto.LineupId);
        await GetRequiredMemberAsync(dto.MemberId);
        await RequireConfirmedSignupAsync(lineup.TastingId, dto.MemberId);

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

        var lineup = await GetRequiredLineupAsync(dto.LineupId);
        await GetRequiredMemberAsync(dto.MemberId);
        await RequireConfirmedSignupAsync(lineup.TastingId, dto.MemberId);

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



    private async Task<TastingLineup> GetRequiredLineupAsync(int lineupId)
    {
        var lineup = await _lineups.GetByIdAsync(lineupId);
        if (lineup is null)
            throw new BadRequestException("LineupId does not exist.");
        return lineup;
    }

    private async Task<Member> GetRequiredMemberAsync(int memberId)
    {
        var member = await _members.GetByIdAsync(memberId);
        if (member is null)
            throw new BadRequestException("MemberId does not exist.");
        return member;
    }

    private async Task RequireConfirmedSignupAsync(int tastingId, int memberId)
    {
        var signups = await _signups.FindAsync(signup =>
            signup.TastingId == tastingId &&
            signup.MemberId == memberId &&
            signup.Status == "confirmed");
        if (signups.Count == 0)
            throw new ConflictException(
                "Only members with a confirmed signup can score a tasting.");
    }
}
