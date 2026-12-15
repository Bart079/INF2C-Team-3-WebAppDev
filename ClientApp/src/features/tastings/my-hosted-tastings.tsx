import { HostedTastingCard } from "../../components/HostedTastingCard";
import { useHostedTastings } from "./useHostedTastings";
import "../../css/styles.css";
import "../../css/tastings.css";

export function MyHostedTastingsPage() {
  const {
    user,
    data,
    loading,
    error,
    myTastings,
    cancellingTastingId,
    cancellationFeedback,
    saveLineup,
    cancelTasting,
  } = useHostedTastings();

  if (loading) {
    return <p>Loading your tastings...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!user) {
    return <p>You need to log in to view your tastings.</p>;
  }

  return (
    <main>
      <h1>My Hosted Tastings</h1>
      {cancellationFeedback && (
        <p role={cancellationFeedback.type === "error" ? "alert" : "status"}>
          {cancellationFeedback.message}
        </p>
      )}

      {myTastings.length === 0 ? (
        <p>You have not hosted any upcoming tastings.</p>
      ) : (
        <div className="card_list">
          {myTastings.map((tasting) => (
            <HostedTastingCard
              key={tasting.id}
              tasting={tasting}
              beans={data?.beans ?? []}
              signups={data?.signups ?? []}
              onSaveLineup={saveLineup}
              onCancelTasting={cancelTasting}
              cancellingTastingId={cancellingTastingId}
            />
          ))}
        </div>
      )}
    </main>
  );
}
