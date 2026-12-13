import { useId, type InputHTMLAttributes } from "react";

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

export function TextField({
  label,
  hint,
  error,
  id,
  className = "",
  "aria-describedby": ariaDescribedBy,
  ...inputProps
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = \`\${inputId}-message\`;
  const describedBy = [ariaDescribedBy, hint || error ? messageId : undefined]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className="taskly-field">
      <label className="taskly-field__label" htmlFor={inputId}>
        {label}
      </label>
      <input
        id={inputId}
        className={\`taskly-field__input \${error ? "taskly-field__input--error" : ""} \${className}\`.trim()}
        aria-invalid={error ? true : inputProps["aria-invalid"]}
        aria-describedby={describedBy}
        {...inputProps}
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
