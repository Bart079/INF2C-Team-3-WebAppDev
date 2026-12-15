import { useState } from "react";
import { useAuth } from "../../auth/AuthContext";
import { hasRole } from "../../auth/roles";
import * as tastingSignupsApi from "../../api/TastingSignups";
import * as tastingsApi from "../../api/Tastings";
import { useFetch } from "../../hooks/useFetch";
import type { SignupFeedback } from "../../types/UpcomingTastingsProps";

export function useTastings() {
  const { user } = useAuth();
  const { data, loading, error, setData } = useFetch(tastingsApi.getAll, []);
  const [signingUpTastingId, setSigningUpTastingId] = useState<number | null>(
    null,
  );
  const [signupFeedback, setSignupFeedback] = useState<
    Record<number, SignupFeedback>
  >({});
  const [confirmingKeyTastingId, setConfirmingKeyTastingId] =
    useState<number | null>(null);
  const [keyFeedback, setKeyFeedback] = useState<Record<number, string>>({});
  const [cancellingTastingId, setCancellingTastingId] =
    useState<number | null>(null);
  const [cancellationFeedback, setCancellationFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const tastings = data?.tastings ?? [];

  async function signup(tastingId: number): Promise<boolean> {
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

  async function confirmKey(tastingId: number): Promise<boolean> {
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

  async function cancelTasting(tastingId: number): Promise<boolean> {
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
                item.id === tastingId ? { ...item, cancelled: true } : item,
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
          err instanceof Error ? err.message : "Could not cancel this tasting.",
      });
      return false;
    } finally {
      setCancellingTastingId(null);
    }
  }

  return {
    tastings,
    beans: data?.beans ?? [],
    signups: data?.signups ?? [],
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
  };
}
