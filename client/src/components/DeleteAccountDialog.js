import { useEffect, useRef, useState } from "react";
import { deleteAccount } from "../api.js";

export default function DeleteAccountDialog({ onClose, onDeleted }) {
  const dialog = useRef(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await deleteAccount(password);
      onDeleted();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} className="delete_dialog" onClose={onClose} aria-labelledby="delete_title">
      <form onSubmit={submit}>
        <h2 id="delete_title">Delete account</h2>
        <p>This permanently deletes your account, notes, reviews and chat messages.</p>
        <label htmlFor="delete_password">Your password</label>
        <input
          id="delete_password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="delete_error" role="alert">{error}</p>}
        <div className="delete_actions">
          <button type="button" onClick={() => dialog.current.close()}>Cancel</button>
          <button type="submit" className="danger" disabled={busy}>Delete account</button>
        </div>
      </form>
    </dialog>
  );
}
