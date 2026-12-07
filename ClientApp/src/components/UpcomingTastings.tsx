import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { hasRole } from "../auth/roles";
import type { UpcomingTastingsProps } from "../types/UpcomingTastingsProps";


export function UpcomingTastings({
  tastings,
  beans,
  signups,
  onSignup,
  signingUpTastingId,
  signupFeedback,
  onConfirmKey,
  confirmingKeyTastingId,
  keyFeedback,
  onCancelTasting,
  cancellingTastingId,
}: UpcomingTastingsProps) {
  const [confirmingCancellationTastingId, setConfirmingCancellationTastingId] =
    useState<number | null>(null);
  const { user } = useAuth();
  const committee = hasRole(user, "committee");
  const beanNames = new Map(beans.map((bean) => [bean.id, bean.name]));
  const now = new Date();
  const upcomingTastings = tastings.filter(
    (tasting) =>
      !tasting.cancelled &&
      new Date(`${tasting.date}T${tasting.time}`) >= now,
  );

  return (
    <div className="card_list">
      {upcomingTastings.map((tasting) => {
        const confirmedSignups = signups.filter(
          (signup) =>
            signup.tasting.id === tasting.id && signup.status === "confirmed",
        );
        const userSignup = signups.find(
          (signup) =>
            signup.tasting.id === tasting.id && signup.member.id === user?.id,
        );
        const feedback = signupFeedback[tasting.id];
        const keyError = keyFeedback[tasting.id];

        return (
          <article className="card" key={tasting.id}>
            <p>Upcoming Tasting:</p>
            <p>
              Status:{" "}
              {tasting.cancelled
                ? "Cancelled"
                : tasting.keyStatus === "available"
                  ? "Confirmed"
                  : tasting.keyStatus === "awaiting"
                    ? "Waiting for confirmation"
                    : "Unavailable"}
            </p>
            <p>Date: {tasting.date}</p>
            <p>Time: {tasting.time}</p>
            <p>Capacity: {tasting.capacity}</p>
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
            {committee && !tasting.cancelled && (
              <>
                {tasting.keyStatus !== "available" && (
                  <button
                    type="button"
                    disabled={confirmingKeyTastingId === tasting.id}
                    onClick={() => void onConfirmKey(tasting.id)}
                  >
                    {confirmingKeyTastingId === tasting.id
                      ? "Confirming..."
                      : "I will bring the key"}
                  </button>
                )}
                {confirmingCancellationTastingId === tasting.id ? (
                  <div>
                    <p>Are you sure you want to cancel this tasting?</p>
                    <button
                      type="button"
                      disabled={cancellingTastingId !== null}
                      onClick={() => void onCancelTasting(tasting.id)}
                    >
                      {cancellingTastingId === tasting.id
                        ? "Cancelling..."
                        : "Yes, cancel"}
                    </button>
                    <button
                      type="button"
                      disabled={cancellingTastingId !== null}
                      onClick={() => setConfirmingCancellationTastingId(null)}
                    >
                      No
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={
                      cancellingTastingId !== null ||
                      confirmingKeyTastingId === tasting.id
                    }
                    onClick={() =>
                      setConfirmingCancellationTastingId(tasting.id)
                    }
                  >
                    Cancel tasting
                  </button>
                )}
              </>
            )}
            {user ? (
              userSignup ? (
                <p role="status">
                  {userSignup.status === "waiting"
                    ? `You are on the waiting list${userSignup.queuePosition === null ? "." : ` at position ${userSignup.queuePosition}.`}`
                    : "Your participation is confirmed."}
                </p>
              ) : (
                <button
                  type="button"
                  disabled={signingUpTastingId === tasting.id}
                  onClick={() => void onSignup(tasting.id)}
                >
                  {signingUpTastingId === tasting.id
                    ? "Signing up..."
                    : "I want to participate"}
                </button>
              )
            ) : (
              <p>
                To participate, you need to <Link to="/login">log in</Link>.
              </p>
            )}
            {feedback && (
              <p role="alert">{feedback.message}</p>
            )}
            {keyError && <p role="alert">{keyError}</p>}
            <br />
             <br />

            <Link to={`/tastings/${tasting.id}`} className="button-link">
              Details
            </Link>
          </article>
        );
      })}
    </div>
  );
}