"use client";

import { useId, useState, forwardRef, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, type = "text", className = "", id, "aria-describedby": describedBy, ...props }, ref
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = inputId + "-message";
  const [showPassword, setShowPassword] = useState(false);
  const password = type === "password";
  return (
    <div className="taskly-auth-field">
      <label htmlFor={inputId}>{label}</label>
      <div className="taskly-auth-input-wrap">
        <input {...props} ref={ref} id={inputId} type={password && showPassword ? "text" : type}
          className={"taskly-field__input" + (password ? " taskly-password-input" : "") + (error ? " taskly-field__input--error" : "") + " " + className}
          aria-invalid={error ? true : props["aria-invalid"]}
          aria-describedby={[describedBy, error || hint ? messageId : undefined].filter(Boolean).join(" ") || undefined} />
        {password && (
          <button type="button" className="taskly-password-toggle" aria-label={showPassword ? "Hide " + label.toLowerCase() : "Show " + label.toLowerCase()}
            onClick={() => setShowPassword(value => !value)}>
            {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        )}
      </div>
      {(error || hint) && <p id={messageId} className={error ? "taskly-auth-error" : "taskly-auth-hint"}>{error ?? hint}</p>}
    </div>
  );
});

export default Input;
