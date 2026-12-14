import type { ReactNode } from "react";

export interface SectionHeadingProps {
  title: string;
  eyebrow?: string;
  description?: string;
  actions?: ReactNode;
  as?: "h1" | "h2" | "h3";
}

export function SectionHeading({
  title,
  eyebrow,
  description,
  actions,
  as = "h2",
}: SectionHeadingProps) {
  const Heading = as;

  return (
    <div className="taskly-section-heading">
      <div className="taskly-section-heading__copy">
        {eyebrow && <p className="taskly-eyebrow">{eyebrow}</p>}
        <Heading className="taskly-section-heading__title">{title}</Heading>
        {description && (
          <p className="taskly-section-heading__description">{description}</p>
        )}
      </div>
      {actions && <div className="taskly-section-heading__actions">{actions}</div>}
    </div>
  );
}
