import { useId, type InputHTMLAttributes, type Ref } from "react";

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
  ref?: Ref<HTMLInputElement>;
}

export function TextField({
  label,
  hint,
  error,
  ref: inputRef,
  id,
  className = "",
  "aria-describedby": ariaDescribedBy,
  ...inputProps
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  const describedBy = [ariaDescribedBy, hint || error ? messageId : undefined]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className="taskly-field">
      <label className="taskly-field__label" htmlFor={inputId}>
        {label}
      </label>
      <input
        {...inputProps}
        ref={inputRef}
        id={inputId}
        className={`taskly-field__input ${error ? "taskly-field__input--error" : ""} ${className}`.trim()}
        aria-invalid={error ? true : inputProps["aria-invalid"]}
        aria-describedby={describedBy}
      />
      {(hint || error) && (
        <p
          id={messageId}
          className={error ? "taskly-field__message taskly-field__message--error" : "taskly-field__message"}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
