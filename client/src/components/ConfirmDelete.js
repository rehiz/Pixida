import { useState } from "react";

// A delete button that asks first. onDelete may be async; if it fails, its message is shown
export default function ConfirmDelete({ label = "Delete", question, onDelete }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setBusy(true);
    setError("");
    try {
      await onDelete();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (!asking) return <button type="button" className="ask_delete" onClick={() => setAsking(true)}>{label}</button>;

  return (
    <span className="confirm_delete" role="group" aria-label={question}>
      {error ? <span role="alert">{error}</span> : <span>{question}</span>}
      <button type="button" className="ask_delete" autoFocus onClick={() => { setAsking(false); setError(""); }}>Keep</button>
      <button type="button" className="ask_delete danger" disabled={busy} onClick={remove}>Delete</button>
    </span>
  );
}
