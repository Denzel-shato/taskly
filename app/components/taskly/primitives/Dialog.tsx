"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  className = "",
}: DialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="taskly-dialog-overlay" />
        <DialogPrimitive.Content className={("taskly-dialog " + className).trim()}>
          <div className="taskly-dialog__header">
            <div>
              <DialogPrimitive.Title className="taskly-dialog__title">
                {title}
              </DialogPrimitive.Title>
              {description && (
                <DialogPrimitive.Description className="taskly-dialog__description">
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close asChild>
              <button className="taskly-icon-button" type="button" aria-label="Close dialog">
                <X size={18} aria-hidden="true" />
              </button>
            </DialogPrimitive.Close>
          </div>
          <div className="taskly-dialog__body">{children}</div>
          {footer && <div className="taskly-dialog__footer">{footer}</div>}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
