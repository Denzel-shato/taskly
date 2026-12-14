"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Dialog } from "@/app/components/taskly/primitives/Dialog";
import { Button } from "@/app/components/taskly/primitives/Button";
import { TextField } from "@/app/components/taskly/primitives/TextField";
import styles from "@/app/components/taskly/primitives/WorkspaceDialog.module.css";
import {
  clientFormSchema,
  defaultClientFormValues,
  type ClientFormValues,
} from "./lib/clientFormSchema";

interface AddClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: ClientFormValues) => Promise<void>;
}

export default function AddClientModal({ isOpen, onClose, onSubmit }: AddClientModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ClientFormValues>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: defaultClientFormValues,
  });

  useEffect(() => {
    if (isOpen) reset(defaultClientFormValues);
  }, [isOpen, reset]);

  const submit = handleSubmit(async values => {
    try {
      await onSubmit(values);
      reset(defaultClientFormValues);
      onClose();
    } catch {
      // The parent already reports the save failure; keep the dialog open for a retry.
    }
  });

  return (
    <Dialog
      open={isOpen}
      onOpenChange={nextOpen => { if (!nextOpen) onClose(); }}
      title="Add a client"
      description="Add the contact details you need to keep this relationship and its work together."
      className="taskly-dialog--roomy"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
          <Button type="submit" form="add-client-form" disabled={isSubmitting}>
            {isSubmitting ? <><Loader2 size={15} className="animate-spin" aria-hidden="true" />Saving…</> : "Save client"}
          </Button>
        </>
      }
    >
      <form id="add-client-form" className={styles.form} onSubmit={submit}>
        <TextField
          id="client-name"
          label="Client Name"
          {...register("name")}
          autoFocus
          required
          placeholder="e.g. Sophia Andreou"
          error={errors.name?.message}
        />
        <TextField
          id="client-company"
          label="Company Name"
          {...register("company")}
          placeholder="e.g. Meridian Studio"
          error={errors.company?.message}
        />
        <div className={styles.fieldGrid}>
          <TextField
            id="client-email"
            label="Email"
            {...register("email")}
            type="email"
            placeholder="client@company.com"
            error={errors.email?.message}
          />
          <TextField
            id="client-phone"
            label="Phone Number"
            {...register("phone")}
            type="tel"
            placeholder="+1 (415) 820-3341"
            error={errors.phone?.message}
          />
        </div>
        <TextField
          id="client-address"
          label="Address"
          {...register("address")}
          placeholder="Street address"
          error={errors.address?.message}
        />
        <label className={styles.field}>
          <span className={styles.label}>Notes</span>
          <textarea
            id="client-notes"
            {...register("notes")}
            rows={3}
            placeholder="Any additional context about this client…"
            className={`${styles.input} ${styles.textarea}`}
          />
          {errors.notes?.message && <span className={styles.error} role="alert">{errors.notes.message}</span>}
        </label>
      </form>
    </Dialog>
  );
}
