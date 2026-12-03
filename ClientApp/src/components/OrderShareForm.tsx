import { useRef, useState } from "react";
import type { FormEvent } from "react";
import type { OrderShareForm } from "../types/OrderShareForm";

export function OrderShareForm({ currentGrams, onSave, onDelete }: OrderShareForm) {
  const [grams, setGrams] = useState(currentGrams > 0 ? String(currentGrams) : "");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const submittingRef = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;

    setError("");
    setSaved(false);
    setDeleted(false);
    const amount = Number(grams);

    if (!grams.trim() || !Number.isInteger(amount) || amount <= 0 || amount > 2147483647) {
      setError("Enter a positive whole number of grams within the allowed range.");
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      await onSave(amount);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save your share.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (submittingRef.current || currentGrams <= 0) return;
    if (!window.confirm("Are you sure you want to delete your share?")) return;

    submittingRef.current = true;
    setDeleting(true);
    setError("");
    setSaved(false);
    setDeleted(false);

    try {
      await onDelete();
      setGrams("");
      setDeleted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete your share.");
    } finally {
      submittingRef.current = false;
      setDeleting(false);
    }
  }

  return (
    <section className="order_share_card">
      <h2>Your Share</h2>
      <p>{currentGrams > 0 ? `Your current share: ${currentGrams} g` : "You haven't joined this order yet."}</p>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="shareGrams">Amount (g)</label>
        <input
          id="shareGrams"
          type="number"
          min="1"
          step="1"
          max="2147483647"
          disabled={submitting || deleting}
          value={grams}
          onChange={event => {
            setGrams(event.target.value);
            setError("");
            setSaved(false);
            setDeleted(false);
          }}
          required
        />
        {error && <p role="alert" className="form_error">{error}</p>}
        {saved && <p role="status">Share saved successfully.</p>}
        {deleted && <p role="status">Share deleted successfully.</p>}
        <div className="order_share_actions">
          <button type="submit" disabled={submitting || deleting}>
            {submitting ? "Saving..." : currentGrams > 0 ? "Update Share" : "Join Order"}
          </button>
          {currentGrams > 0 && (
            <button type="button" onClick={handleDelete} disabled={submitting || deleting}>
              {deleting ? "Deleting..." : "Delete Share"}
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
