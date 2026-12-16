import { useState, type FormEvent, type ChangeEvent } from "react";
import { useAuth } from "../../auth/AuthContext";
import * as beansApi from "../../api/Beans";
import * as tastingLineupsApi from "../../api/TastingLineups";
import * as tastingsApi from "../../api/Tastings";
import { useFetch } from "../../hooks/useFetch";

type CreateFeedback = {
  type: "success" | "error";
  message: string;
  tastingId?: number;
};

export function useCreateTasting() {
  const { user } = useAuth();
  const {
    data: beans,
    loading: beansLoading,
    error: beansError,
  } = useFetch(beansApi.getAll, []);
  const availableBeans = beans ?? [];
  const [amountOfBeans, setAmountOfBeans] = useState(1);
  const [beanIds, setBeanIds] = useState<Array<number | "">>([""]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<CreateFeedback | null>(null);

  function changeAmountOfBeans(event: ChangeEvent<HTMLInputElement>) {
    const amount = Math.max(0, Math.floor(Number(event.currentTarget.value)));
    setAmountOfBeans(amount);
    setBeanIds((current) =>
      Array.from({ length: amount }, (_, index) => current[index] ?? ""),
    );
  }

  function changeBean(index: number, value: string) {
    setBeanIds((current) =>
      current.map((beanId, currentIndex) =>
        currentIndex === index
          ? value === ""
            ? ""
            : Number(value)
          : beanId,
      ),
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>): Promise<boolean> {
    event.preventDefault();
    const form = event.currentTarget;
    setFeedback(null);

    if (!user) {
      setFeedback({
        type: "error",
        message: "You need to log in before creating a tasting.",
      });
      return false;
    }

    const formData = new FormData(form);
    const dateTimeValue = String(formData.get("tastingTime") ?? "");
    const [date, time] = dateTimeValue.split("T");
    const capacity = Number(formData.get("capacity"));
    const selectedBeanIds = beanIds.filter(
      (beanId): beanId is number => beanId !== "",
    );

    if (!date || !time || !Number.isFinite(capacity) || capacity < 1) {
      setFeedback({
        type: "error",
        message: "Enter a valid date, time, and capacity.",
      });
      return false;
    }

    if (selectedBeanIds.length !== amountOfBeans) {
      setFeedback({
        type: "error",
        message: "Choose a bean for every lineup position.",
      });
      return false;
    }

    setSaving(true);
    let createdTastingId: number | undefined;
    let savedLineupCount = 0;

    try {
      const tasting = await tastingsApi.create({
        hostId: user.id,
        date,
        time,
        capacity,
        cancelled: false,
        keyStatus: "awaiting",
      });
      createdTastingId = tasting.id;

      for (const [index, beanId] of selectedBeanIds.entries()) {
        await tastingLineupsApi.create({
          tastingId: tasting.id,
          beanId,
          position: index + 1,
        });
        savedLineupCount += 1;
      }

      setFeedback({
        type: "success",
        message: "Tasting and lineup created successfully.",
        tastingId: tasting.id,
      });
      form.reset();
      setAmountOfBeans(1);
      setBeanIds([""]);
      return true;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Could not create the tasting.";
      setFeedback({
        type: "error",
        message: createdTastingId
          ? `Tasting #${createdTastingId} was created, but only ${savedLineupCount} of ${selectedBeanIds.length} lineup beans were saved. ${errorMessage}`
          : errorMessage,
        tastingId: createdTastingId,
      });
      return false;
    } finally {
      setSaving(false);
    }
  }

  return {
    availableBeans,
    beansLoading,
    beansError,
    amountOfBeans,
    beanIds,
    saving,
    feedback,
    changeAmountOfBeans,
    changeBean,
    submit,
  };
}
