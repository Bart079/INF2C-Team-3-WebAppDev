import { Link } from "react-router";
import { useFetch } from "../../hooks/useFetch";
import * as tastingsApi from "../../api/Tastings";
import { UpcomingTastings } from "../../components/UpcomingTastings";
import { hasRole } from "../../auth/roles";
import { useAuth } from "../../auth/AuthContext";
import { useState } from "react";
import * as tastingSignupsApi from "../../api/TastingSignups";
import type { SignupFeedback } from "../../types/UpcomingTastingsProps";

import "../../css/styles.css";
import "../../css/tastings.css";


export function TastingsPage() {
    const { data, loading, error, setData } = useFetch(tastingsApi.getAll, []);
    const tastings = data?.tastings ?? [];
    const beans = data?.beans ?? [];
    const signups = data?.signups ?? [];
    const { user } = useAuth();
    const isHost = hasRole(user, "host");
    const [signingUpTastingId, setSigningUpTastingId] = useState<number | null>(null);
    const [signupFeedback, setSignupFeedback] = useState<
        Record<number, SignupFeedback>
    >({});
    const [confirmingKeyTastingId, setConfirmingKeyTastingId] = useState<number | null>(null);
    const [keyFeedback, setKeyFeedback] = useState<Record<number, string>>({});
    const [cancellingTastingId, setCancellingTastingId] = useState<number | null>(null);
    const [cancellationFeedback, setCancellationFeedback] = useState<{
        type: "success" | "error";
        message: string;
    } | null>(null);

    async function handleSignup(tastingId: number): Promise<boolean> {
        if (!user) {
            return false;
        }

        setSigningUpTastingId(tastingId);
        setSignupFeedback((current) => {
            const next = { ...current };
            delete next[tastingId];
            return next;
        });

        try {
            const signup = await tastingSignupsApi.create({
                tastingId,
                memberId: user.id,
            });

            setData((current) =>
                current
                    ? { ...current, signups: [...current.signups, signup] }
                    : current,
            );
            return true;
        } catch (err) {
            setSignupFeedback((current) => ({
                ...current,
                [tastingId]: {
                    message:
                        err instanceof Error
                            ? err.message
                            : "Could not sign up for this tasting.",
                },
            }));
            return false;
        } finally {
            setSigningUpTastingId(null);
        }
    }

    async function handleConfirmKey(tastingId: number): Promise<boolean> {
        const tasting = tastings.find((item) => item.id === tastingId);
        if (!user || !hasRole(user, "committee") || !tasting) {
            return false;
        }

        setConfirmingKeyTastingId(tastingId);
        setKeyFeedback((current) => {
            const next = { ...current };
            delete next[tastingId];
            return next;
        });

        try {
            await tastingsApi.update(tastingId, {
                hostId: tasting.host.id,
                date: tasting.date,
                time: tasting.time,
                capacity: tasting.capacity,
                cancelled: tasting.cancelled,
                keyStatus: "available",
            });

            setData((current) =>
                current
                    ? {
                          ...current,
                          tastings: current.tastings.map((item) =>
                              item.id === tastingId
                                  ? { ...item, keyStatus: "available" }
                                  : item,
                          ),
                      }
                    : current,
            );
            return true;
        } catch (err) {
            setKeyFeedback((current) => ({
                ...current,
                [tastingId]:
                    err instanceof Error
                        ? err.message
                        : "Could not confirm the key for this tasting.",
            }));
            return false;
        } finally {
            setConfirmingKeyTastingId(null);
        }
    }

    async function handleCancelTasting(tastingId: number): Promise<boolean> {
        const tasting = tastings.find((item) => item.id === tastingId);
        if (!user || !hasRole(user, "committee") || !tasting) {
            return false;
        }

        setCancellingTastingId(tastingId);
        setCancellationFeedback(null);

        try {
            await tastingsApi.update(tastingId, {
                hostId: tasting.host.id,
                date: tasting.date,
                time: tasting.time,
                capacity: tasting.capacity,
                cancelled: true,
                keyStatus: tasting.keyStatus,
            });

            setData((current) =>
                current
                    ? {
                          ...current,
                          tastings: current.tastings.map((item) =>
                              item.id === tastingId
                                  ? { ...item, cancelled: true }
                                  : item,
                          ),
                      }
                    : current,
            );
            setCancellationFeedback({
                type: "success",
                message: "Tasting cancelled.",
            });
            return true;
        } catch (err) {
            setCancellationFeedback({
                type: "error",
                message:
                    err instanceof Error
                        ? err.message
                        : "Could not cancel this tasting.",
            });
            return false;
        } finally {
            setCancellingTastingId(null);
        }
    }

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
                onSignup={handleSignup}
                signingUpTastingId={signingUpTastingId}
                signupFeedback={signupFeedback}
                onConfirmKey={handleConfirmKey}
                confirmingKeyTastingId={confirmingKeyTastingId}
                keyFeedback={keyFeedback}
                onCancelTasting={handleCancelTasting}
                cancellingTastingId={cancellingTastingId}
            />
        </div>
    );
}