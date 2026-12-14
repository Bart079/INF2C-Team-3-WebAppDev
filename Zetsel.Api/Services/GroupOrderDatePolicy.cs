using Zetsel.Api.Models;

namespace Zetsel.Api.Services;

internal static class GroupOrderDatePolicy
{
    private static readonly TimeZoneInfo ClubTimeZone =
        TimeZoneInfo.FindSystemTimeZoneById("Europe/Amsterdam");

    public static DateOnly Today => DateOnly.FromDateTime(
        TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, ClubTimeZone));

    public static bool IsOpen(GroupOrder order, DateOnly today) =>
        order.Status == "Open" && order.ClosingDate >= today;

    public static string EffectiveStatus(GroupOrder order, DateOnly today) =>
        order.Status == "Open" && order.ClosingDate < today
            ? "Closed"
            : order.Status;
}
