"use client";

import { useState, forwardRef } from "react";
import { Eye, EyeOff } from "lucide-react";

interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      type = "text",
      className = "",
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);

    const isPassword = type === "password";

    const inputType = isPassword
      ? showPassword
        ? "text"
        : "password"
      : type;

    return (
      <div className="flex flex-col gap-1.5">
        <label className="text-[13px] font-medium tracking-wide text-zinc-700 dark:text-zinc-300">
          {label}
        </label>

        <div className="relative group">
          <input
            ref={ref}
            type={inputType}
            className={`
              w-full
              px-4
              py-3
              rounded-xl
              text-sm

              bg-white
              dark:bg-white/[0.04]

              text-zinc-900
              dark:text-white/80

              placeholder:text-zinc-400
              dark:placeholder:text-zinc-600

              border
              border-zinc-300
              dark:border-white/[0.08]

              shadow-sm
              dark:shadow-none

              outline-none
              ring-0

              transition-all
              duration-200

              hover:border-zinc-400
              dark:hover:border-white/[0.12]

              hover:bg-white
              dark:hover:bg-white/[0.05]

              focus:border-cyan-500
              dark:focus:border-cyan-500/40

              focus:ring-2
              focus:ring-cyan-500/15

              focus:bg-white
              dark:focus:bg-white/[0.06]

              ${
                error
                  ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20"
                  : ""
              }

              ${isPassword ? "pr-12" : ""}

              ${className}
            `}
            {...props}
          />

          {isPassword && (
            <button
              type="button"
              onClick={() =>
                setShowPassword(!showPassword)
              }
              tabIndex={-1}
              className="
                absolute
                right-3.5
                top-1/2
                -translate-y-1/2

                text-zinc-500
                dark:text-zinc-600

                hover:text-zinc-700
                dark:hover:text-zinc-300

                transition-colors
              "
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {error && (
          <p className="flex items-center gap-1.5 text-[12px] text-rose-500 dark:text-rose-400">
            <span className="w-1 h-1 rounded-full bg-rose-500 dark:bg-rose-400 flex-shrink-0" />
            {error}
          </p>
        )}

        {hint && !error && (
          <p className="text-[12px] text-zinc-500 dark:text-zinc-500">
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;

