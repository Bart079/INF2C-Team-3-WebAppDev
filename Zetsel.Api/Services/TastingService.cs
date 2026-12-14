using Zetsel.Api.Dtos;
using Zetsel.Api.Exceptions;
using Zetsel.Api.Models;
using Zetsel.Api.Repositories;

namespace Zetsel.Api.Services;

public class TastingService : ITastingService
{
    private readonly IRepository<Tasting> _tastings;
    private readonly IRepository<Member> _members;
    private readonly IRepository<TastingLineup> _lineups;
    private readonly IRepository<TastingSignup> _signups;

    public TastingService(
        IRepository<Tasting> tastings,
        IRepository<Member> members,
        IRepository<TastingLineup> lineups,
        IRepository<TastingSignup> signups)
    {
        _tastings = tastings;
        _members = members;
        _lineups = lineups;
        _signups = signups;
    }

    public async Task<List<TastingDto>> GetAllAsync()
    {
        var tastings = await _tastings.GetAllAsync(tasting => tasting.Host);
        return tastings.Select(ToDto).ToList();
    }

    public async Task<TastingDto?> GetByIdAsync(int id)
    {
        var tasting = await _tastings.GetByIdAsync(id, tasting => tasting.Host);
        return tasting is null ? null : ToDto(tasting);
    }

    public async Task<TastingDto> CreateAsync(CreateTastingDto dto)
    {
        var host = await _members.GetByIdAsync(dto.HostId);
        if (host is null)
            throw new BadRequestException("HostId does not exist.");

        var tasting = new Tasting
        {
            HostId = dto.HostId,
            Host = host,
            Date = dto.Date,
            Time = dto.Time,
            Capacity = dto.Capacity,
            Cancelled = dto.Cancelled,
            KeyStatus = dto.KeyStatus
        };

        _tastings.Add(tasting);
        await _tastings.SaveChangesAsync();

        return await GetByIdAsync(tasting.Id)
            ?? throw new InvalidOperationException(
                $"Created tasting {tasting.Id} could not be reloaded.");
    }

     public async Task<bool> DeleteAsync(int id)
    {
        var tasting = await _tastings.GetByIdAsync(id);
        if (tasting is null) return false;

         var lineups = await _lineups.FindAsync(lineup => lineup.TastingId == id);
         if (lineups.Count > 0)
             throw new ConflictException(
                 "Cannot delete a tasting with existing lineups.");

         var signups = await _signups.FindAsync(signup => signup.TastingId == id);
         if (signups.Count > 0)
             throw new ConflictException(
                 "Cannot delete a tasting with existing signups.");

        _tastings.Delete(tasting);
        await _tastings.SaveChangesAsync();

        return true;
    }
    public async Task<TastingDto?> UpdateAsync(int id, UpdateTastingDto dto)
    {
        var tasting = await _tastings.GetByIdAsync(id);
        if (tasting is null) return null;

        var host = await _members.GetByIdAsync(dto.HostId);
        if (host is null)
            throw new BadRequestException("HostId does not exist.");

        tasting.HostId = dto.HostId;
        tasting.Date = dto.Date;
        tasting.Time = dto.Time;
        tasting.Capacity = dto.Capacity;
        tasting.Cancelled = dto.Cancelled;
        tasting.KeyStatus = dto.KeyStatus;
        await _tastings.SaveChangesAsync();
        return await GetByIdAsync(tasting.Id);
    }

    internal static TastingReferenceDto ToReferenceDto(Tasting tasting) => new()
    {
        Id = tasting.Id,
        Date = tasting.Date,
        Time = tasting.Time,
        Capacity = tasting.Capacity,
        Cancelled = tasting.Cancelled,
        KeyStatus = tasting.KeyStatus
    };

    private static TastingDto ToDto(Tasting tasting) => new()
    {
        Id = tasting.Id,
        Date = tasting.Date,
        Time = tasting.Time,
        Capacity = tasting.Capacity,
        Cancelled = tasting.Cancelled,
        KeyStatus = tasting.KeyStatus,
        Host = ToMemberDto(tasting.Host)
    };

    internal static MemberDto ToMemberDto(Member member) => new()
    {
        Id = member.Id,
        Username = member.Username,
        IsCommittee = member.IsCommittee
    };

}
