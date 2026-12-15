import { Link } from "react-router";
import { useTastingDetail } from "./useTastingDetail";
import "../../css/tastings.css";

export function TastingsDetailPage() {
  const {
    user,
    loading,
    error,
    tasting,
    userSignup,
    confirmedSignups,
    beanNames,
  } = useTastingDetail();

  return (
    <section className="tasting_details">
      <h1>Tasting Details</h1>
      {loading && <p>Loading tasting...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && (!tasting || tasting.cancelled) && (
        <p role="alert">Tasting not found</p>
      )}

      {!loading && !error && tasting && !tasting.cancelled && (
        <article className="card">
          <h2>Tasting #{tasting.id}</h2>
          <p>
            Status:{" "}
            {tasting.keyStatus === "available"
              ? "Confirmed"
              : tasting.keyStatus === "awaiting"
                ? "Waiting for confirmation"
                : "Unavailable"}
          </p>
          <p>Date: {tasting.date}</p>
          <p>Time: {tasting.time}</p>
          <p>Capacity: {tasting.capacity}</p>
          {user && (
            <p>
              Your participation:{" "}
              {userSignup
                ? userSignup.status === "waiting"
                  ? `On the waiting list${userSignup.queuePosition === null ? "" : ` — position ${userSignup.queuePosition}`}`
                  : userSignup.status === "confirmed"
                    ? "Confirmed"
                    : userSignup.status
                : "You are not signed up."}
            </p>
          )}
          <p>
            Available spots:{" "}
            {Math.max(0, tasting.capacity - confirmedSignups.length)}
          </p>
          <p>
            Beans:{" "}
            {tasting.lineup
              .slice()
              .sort((a, b) => a.position - b.position)
              .map(
                (item) =>
                  beanNames.get(item.beanId) ?? `Unknown bean (${item.beanId})`,
              )
              .join(", ")}
          </p>
        </article>
      )}

      <Link to="/tastings" className="button-link">
        Back to Tastings
      </Link>
    </section>
  );
}
