import { useState } from "react";
import { useAuth } from "../../auth/AuthContext";
import * as tastingLineupsApi from "../../api/TastingLineups";
import * as tastingsApi from "../../api/Tastings";
import { useFetch } from "../../hooks/useFetch";
import type { TastingLineupSaveItem } from "../../types/tasting";

export function useHostedTastings() {
  const { user } = useAuth();
  const { data, loading, error, setData } = useFetch(tastingsApi.getAll, []);
  const [cancellingTastingId, setCancellingTastingId] =
    useState<number | null>(null);
  const [cancellationFeedback, setCancellationFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const myTastings = (data?.tastings ?? []).filter(
    (tasting) =>
      user &&
      tasting.host.id === user.id &&
      !tasting.cancelled &&
      new Date(`${tasting.date}T${tasting.time}`) >= new Date(),
  );

  async function saveLineup(
    tastingId: number,
    lineup: TastingLineupSaveItem[],
  ): Promise<void> {
    const tasting = data?.tastings.find((item) => item.id === tastingId);
    if (!tasting) {
      throw new Error("Could not find this tasting.");
    }

    const retainedIds = new Set(
      lineup.flatMap((item) => (item.id === null ? [] : [item.id])),
    );
    const removedItems = tasting.lineup.filter(
      (item) => !retainedIds.has(item.id),
    );
    const retainedItems = lineup.filter((item) => item.id !== null);
    const maxPosition = Math.max(
      0,
      ...tasting.lineup.map((item) => item.position),
    );

    try {
      for (const item of removedItems) {
        await tastingLineupsApi.remove(item.id);
      }

      for (const [index, item] of retainedItems.entries()) {
        if (item.id !== null) {
          await tastingLineupsApi.update(item.id, {
            tastingId,
            beanId: item.beanId,
            position: maxPosition + index + 1,
          });
        }
      }

      for (const [index, item] of lineup.entries()) {
        if (item.id !== null) {
          await tastingLineupsApi.update(item.id, {
            tastingId,
            beanId: item.beanId,
            position: index + 1,
          });
        }
      }

      for (const [index, item] of lineup.entries()) {
        if (item.id === null) {
          await tastingLineupsApi.create({
            tastingId,
            beanId: item.beanId,
            position: index + 1,
          });
        }
      }

      setData(await tastingsApi.getAll());
    } catch (err) {
      try {
        setData(await tastingsApi.getAll());
      } catch (refreshError) {
        const saveMessage =
          err instanceof Error ? err.message : "Could not save the lineup.";
        const refreshMessage =
          refreshError instanceof Error
            ? refreshError.message
            : "Could not reload the tasting.";
        throw new Error(`${saveMessage} ${refreshMessage}`);
      }
      throw err;
    }
  }

  async function cancelTasting(tastingId: number): Promise<boolean> {
    const tasting = data?.tastings.find((item) => item.id === tastingId);
    if (!user || !tasting || tasting.host.id !== user.id) {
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
    user,
    data,
    loading,
    error,
    myTastings,
    cancellingTastingId,
    cancellationFeedback,
    saveLineup,
    cancelTasting,
  };
}
