// A labelled form field with an optional hint and error message.
// Accessibility (Lecture 8):
// - <label htmlFor> is linked to the input's id, so clicking the label focuses
//   the input and screen readers read the label
// - aria-invalid marks the field as having an error
// - aria-describedby links the hint and error text, so they are read out when
//   the field gets focus
// Used for text inputs, selects and textareas: pass `as="select"` or `as="textarea"`.

export default function FormField({
  id,
  label,
  error,
  hint,
  required = false,
  as: Element = "input",
  className,
  children,
  ...inputProps
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  const baseClass =
    Element === "select" ? "select" : Element === "textarea" ? "textarea" : "input";

  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {required && (
          <>
            <span className="required" aria-hidden="true"> *</span>
            <span className="visually-hidden"> (required)</span>
          </>
        )}
      </label>

      {hint && (
        <p id={hintId} className="hint">
          {hint}
        </p>
      )}

      <Element
        id={id}
        name={id}
        className={className ? `${baseClass} ${className}` : baseClass}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
        required={required}
        {...inputProps}
      >
        {children}
      </Element>

      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
