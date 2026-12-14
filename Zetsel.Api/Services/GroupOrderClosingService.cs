using Zetsel.Api.Repositories;

namespace Zetsel.Api.Services;

public class GroupOrderClosingService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<GroupOrderClosingService> _logger;
    private readonly TimeSpan _interval;

    public GroupOrderClosingService(
        IServiceScopeFactory scopeFactory,
        ILogger<GroupOrderClosingService> logger,
        IConfiguration configuration)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
        var minutes = configuration.GetValue<int>("GroupOrderClosing:IntervalMinutes", 5);
        if (minutes < 1 || minutes > 1440)
            throw new InvalidOperationException("GroupOrderClosing:IntervalMinutes must be between 1 and 1440.");

        _interval = TimeSpan.FromMinutes(minutes);
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(_interval);

        try
        {
            do
            {
                try
                {
                    await using var scope = _scopeFactory.CreateAsyncScope();
                    var repository = scope.ServiceProvider.GetRequiredService<GroupOrderClosingRepository>();
                    var count = await repository.CloseExpiredAsync(GroupOrderDatePolicy.Today, stoppingToken);

                    if (count > 0)
                        _logger.LogInformation("Automatically closed {Count} expired group orders.", count);
                }
                catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
                {
                    return;
                }
                catch (Exception exception)
                {
                    _logger.LogError(exception, "Could not close expired group orders. Retrying at the next interval.");
                }
            }
            while (await timer.WaitForNextTickAsync(stoppingToken));
        }
        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
        {
            // Normal shutdown.
        }
    }
}
