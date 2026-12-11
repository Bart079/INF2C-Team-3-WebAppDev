using Zetsel.Api.Dtos;
using Zetsel.Api.Exceptions;
using Zetsel.Api.Models;
using Zetsel.Api.Repositories;

namespace Zetsel.Api.Services;

public class TastingSignupService : ITastingSignupService
{
    private readonly IRepository<TastingSignup> _signups;
    private readonly IRepository<Tasting> _tastings;
    private readonly IRepository<Member> _members;

    public TastingSignupService(
        IRepository<TastingSignup> signups,
        IRepository<Tasting> tastings,
        IRepository<Member> members)
    {
        _signups = signups;
        _tastings = tastings;
        _members = members;
    }

    public async Task<List<TastingSignupDto>> GetAllAsync()
    {
        var signups = await _signups.GetAllAsync(
            signup => signup.Tasting,
            signup => signup.Member);
        var queuePositions = GetQueuePositions(signups);
        return signups
            .Select(signup => ToDto(
                signup,
                queuePositions.TryGetValue(signup.Id, out var position)
                    ? position
                    : null))
            .ToList();
    }

    public async Task<TastingSignupDto?> GetByIdAsync(int id)
    {
        var signup = await _signups.GetByIdAsync(
            id,
            signup => signup.Tasting,
            signup => signup.Member);
        if (signup is null)
        {
            return null;
        }

        var signups = await _signups.GetAllAsync();
        var queuePositions = GetQueuePositions(signups);
        return ToDto(
            signup,
            queuePositions.TryGetValue(signup.Id, out var position)
                ? position
                : null);
    }

    public async Task<TastingSignupDto?> CreateAsync(CreateTastingSignupDto dto)
    {
        var tasting = await _tastings.GetByIdAsync(dto.TastingId);
        if (tasting is null)
            throw new BadRequestException("TastingId does not exist.");
        if (await _members.GetByIdAsync(dto.MemberId) is null)
            throw new BadRequestException("MemberId does not exist.");

        var existing = await _signups.FindAsync(signup =>
            signup.TastingId == dto.TastingId &&
            signup.MemberId == dto.MemberId);
        if (existing.Count > 0)
            throw new ConflictException(
                "This member is already signed up for the tasting.");

        var signups = await _signups.GetAllAsync();
        var confirmedCount = signups.Count(signup =>
            signup.TastingId == dto.TastingId &&
            signup.Status == "confirmed");
        var waitingSignups = signups
            .Where(signup =>
                signup.TastingId == dto.TastingId &&
                signup.Status == "waiting")
            .ToList();
        var status = confirmedCount < tasting.Capacity && waitingSignups.Count == 0
            ? "confirmed"
            : "waiting";

        var signup = new TastingSignup
        {
            TastingId = dto.TastingId,
            MemberId = dto.MemberId,
            Status = status,
            SignedUpAt = DateTime.UtcNow
        };

        _signups.Add(signup);
        await _signups.SaveChangesAsync();

        return await GetByIdAsync(signup.Id)
            ?? throw new InvalidOperationException(
                $"Created tasting signup {signup.Id} could not be reloaded.");
    }


     public async Task<bool> DeleteAsync(int id)
    {
        var signup = await _signups.GetByIdAsync(id);
        if (signup is null) return false;

        _signups.Delete(signup);
        await _signups.SaveChangesAsync();

        return true;
    }

    public async Task<TastingSignupDto?> UpdateAsync(int id, UpdateTastingSignupDto dto)
    {
        var signup = await _signups.GetByIdAsync(id);
        if (signup is null) return null;

        var tasting = await _tastings.GetByIdAsync(dto.TastingId);
        if (tasting is null)
            throw new BadRequestException("TastingId does not exist.");
        if (await _members.GetByIdAsync(dto.MemberId) is null)
            throw new BadRequestException("MemberId does not exist.");

        var existing = await _signups.FindAsync(candidate =>
            candidate.Id != id &&
            candidate.TastingId == dto.TastingId &&
            candidate.MemberId == dto.MemberId);
        if (existing.Count > 0)
            throw new ConflictException(
                "This member is already signed up for the tasting.");

        if (dto.Status == "confirmed")
        {
            var confirmedSignups = await _signups.FindAsync(candidate =>
                candidate.TastingId == dto.TastingId &&
                candidate.Status == "confirmed");
            var currentSignupCountsForCapacity =
                signup.TastingId == dto.TastingId &&
                signup.Status == "confirmed";
            var confirmedCount = confirmedSignups.Count -
                (currentSignupCountsForCapacity ? 1 : 0);

            if (confirmedCount >= tasting.Capacity)
                throw new BadRequestException("Tasting is full.");
        }

        signup.TastingId = dto.TastingId;
        signup.MemberId = dto.MemberId;
        signup.Status = dto.Status;
        signup.SignedUpAt = dto.SignedUpAt;
        await _signups.SaveChangesAsync();

        return await GetByIdAsync(signup.Id);
    }

    private static Dictionary<int, int> GetQueuePositions(
        IEnumerable<TastingSignup> signups)
        => signups
            .Where(signup => signup.Status == "waiting")
            .GroupBy(signup => signup.TastingId)
            .SelectMany(group => group
                .OrderBy(signup => signup.SignedUpAt)
                .ThenBy(signup => signup.Id)
                .Select((signup, index) => new
                {
                    signup.Id,
                    Position = index + 1
                }))
            .ToDictionary(entry => entry.Id, entry => entry.Position);

    private static TastingSignupDto ToDto(
        TastingSignup signup,
        int? queuePosition = null) => new()
    {
        Id = signup.Id,
        Status = signup.Status,
        SignedUpAt = signup.SignedUpAt,
        QueuePosition = queuePosition,
        Tasting = TastingService.ToReferenceDto(signup.Tasting),
        Member = TastingService.ToMemberDto(signup.Member)
    };
}
