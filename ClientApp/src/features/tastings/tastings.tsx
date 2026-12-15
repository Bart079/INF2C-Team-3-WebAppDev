import { Link } from "react-router";
import { UpcomingTastings } from "../../components/UpcomingTastings";
import { hasRole } from "../../auth/roles";
import { useAuth } from "../../auth/AuthContext";
import { useTastings } from "./useTastings";
import "../../css/styles.css";
import "../../css/tastings.css";

export function TastingsPage() {
  const { user } = useAuth();
  const isHost = hasRole(user, "host");
  const {
    tastings,
    beans,
    signups,
    loading,
    error,
    signingUpTastingId,
    signupFeedback,
    confirmingKeyTastingId,
    keyFeedback,
    cancellingTastingId,
    cancellationFeedback,
    signup,
    confirmKey,
    cancelTasting,
  } = useTastings();

  if (loading) {
    return <p>Loading tastings...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

    return (
        
        <div >
            <section className="tasting_intro">
                <h1 className="title">Tastings</h1>
                <h3 className="sub">
                Join us for an amazing coffee tasting experience
                </h3>
                {isHost && (
                    <p className="text boxedintro">
                    <Link to="/my-hosted-tastings">My Hosted Tastings</Link>
                    </p>
                )}

                <p className="text boxedintro">
                Here you can find upcoming tastings.
                </p>
            </section>
            

            <p className="text boxedintro">
                There are a lot of amazing types of beans!
                We love to share beautiful beans and different types of
                roasts with you.
            </p>

            <p className="text">
                We are excited for you to join one of our tastings.
                The tastings fill up fast.
            </p>

            <p className="text">
                If you want to host a tasting, click{" "}
                <Link to="/create-tastings">here</Link>
            </p>

            {cancellationFeedback && (
                <p role={cancellationFeedback.type === "error" ? "alert" : "status"}>
                    {cancellationFeedback.message}
                </p>
            )}

            <UpcomingTastings
                tastings={tastings}
                beans={beans}
                signups={signups}
                onSignup={signup}
                signingUpTastingId={signingUpTastingId}
                signupFeedback={signupFeedback}
                onConfirmKey={confirmKey}
                confirmingKeyTastingId={confirmingKeyTastingId}
                keyFeedback={keyFeedback}
                onCancelTasting={cancelTasting}
                cancellingTastingId={cancellingTastingId}
            />
        </div>
    );
}
