import type { ButtonHTMLAttributes } from "react";

export type TasklyButtonVariant = "primary" | "secondary" | "quiet" | "danger";
export type TasklyButtonSize = "default" | "compact";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: TasklyButtonVariant;
  size?: TasklyButtonSize;
}

export function Button({
  variant = "primary",
  size = "default",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={\`taskly-button taskly-button--\${variant} taskly-button--\${size} \${className}\`.trim()}
      {...props}
    />
  );
}
