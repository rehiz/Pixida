import { useEffect, useRef, useState } from "react";
import { MdClose } from "react-icons/md";
import { Rating } from "react-simple-star-rating";
import { request } from "../api.js";
import PlacePicker from "./PlacePicker.js";

const EMPTY = { country: null, city: null, rating: null, text: "" };

// Stays mounted while closed, so closing it doesn't lose a half-written review.
// `place` ({ country, city }) is what the list is filtered by: a new review starts there
export default function ReviewDialog({ open, place, onClose, onPosted }) {
  const dialog = useRef(null);
  const [draft, setDraft] = useState(EMPTY);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) {
      if (dialog.current.open) dialog.current.close();
      return;
    }
    if (!dialog.current.open) dialog.current.showModal();
    setError("");
    setDraft(d => d.rating || d.text ? d : { ...d, ...place });
    // Only on opening: later filter changes must not touch the draft
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function submit(e) {
    e.preventDefault();
    const text = draft.text.trim();
    if (!draft.country) return setError("Choose a country");
    if (!draft.rating) return setError("Choose a star rating");
    if (!text) return setError("Write a few words about it");

    setBusy(true);
    setError("");
    try {
      const review = await request("/api/reviews", "POST", {
        country: draft.country.label,
        city: draft.city ? draft.city.value : null,
        rating: draft.rating,
        text,
      });
      setDraft(EMPTY);
      onPosted(review);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} className="review_dialog" onClose={onClose} aria-labelledby="review_dialog_title">
      <form onSubmit={submit}>
        <div className="review_dialog-top">
          <h2 id="review_dialog_title">Write a review</h2>
          <button type="button" className="close_modal" aria-label="Close" onClick={onClose}><MdClose /></button>
        </div>
        <PlacePicker
          country={draft.country}
          city={draft.city}
          onChange={(country, city) => setDraft(d => ({ ...d, country, city }))}
          placeholder="Where did you go?"
        />
        <Rating
          key={draft.rating ? "rated" : "empty"}
          initialValue={draft.rating}
          onClick={(rating) => setDraft(d => ({ ...d, rating }))}
          size={28}
          emptyColor="#9dbdd1"
          SVGstyle={{ display: "inline-block" }}
        />
        <textarea
          aria-label="Your review"
          className="reviewInput"
          placeholder="What was it like?"
          maxLength={2000}
          value={draft.text}
          onChange={(e) => setDraft(d => ({ ...d, text: e.target.value }))}
        />
        <div className="review_dialog-bottom">
          {error && <span className="form_error" role="alert">{error}</span>}
          <button type="submit" className="review_submit" disabled={busy}>Post review</button>
        </div>
      </form>
    </dialog>
  );
}
