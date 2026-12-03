import { useEffect, useRef } from "react";

// A confirmation pop-up built on the native HTML <dialog> element.
// Using the native element (rather than a <div> with ARIA) gives us, for free:
// - focus moved into the dialog and kept there while it's open
// - the Escape key closes it
// - the rest of the page is made inert for screen readers
// When it closes, focus goes back to the button that opened it (Lecture 8: focus management).
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const returnFocusRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      returnFocusRef.current = document.activeElement; // remember who opened it
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
      // Return focus to the button that opened the dialog. If that button no longer
      // exists (e.g. its task was just deleted), focus the main content instead so
      // keyboard users aren't sent back to the top of the page.
      const opener = returnFocusRef.current;
      if (opener?.isConnected) opener.focus();
      else document.getElementById("main-content")?.focus();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-message"
      // Escape key fires "cancel": let React state decide instead of closing directly
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onCancel();
      }}
    >
      <h2 id="confirm-dialog-title">{title}</h2>
      <p id="confirm-dialog-message">{message}</p>
      <div className="dialog__actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={busy}>
          {cancelLabel}
        </button>
        <button
          type="button"
          className={`btn ${danger ? "btn-danger" : "btn-primary"}`}
          onClick={onConfirm}
          disabled={busy}
        >
          {busy ? "Please wait..." : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
