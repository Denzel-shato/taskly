"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, X } from "lucide-react";
import {
  clientFormSchema,
  defaultClientFormValues,
  type ClientFormValues,
} from "./lib/clientFormSchema";
import { TasklyLogo } from "@/app/Langing Page Folder/Navbar";

interface AddClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: ClientFormValues) => Promise<void>;
}

const statusOptions: { label: string; value: ClientFormValues["status"] }[] = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

export default function AddClientModal({ isOpen, onClose, onSubmit }: AddClientModalProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ClientFormValues>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: defaultClientFormValues,
  });

  const status = watch("status");

  useEffect(() => {
    if (isOpen) reset(defaultClientFormValues);
  }, [isOpen, reset]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
      reset(defaultClientFormValues);
      onClose();
    } catch {
      // Parent already surfaced an error toast — keep the modal open so the user can retry.
    }
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="taskly-agency-modal-overlay fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-client-title"
            className="taskly-agency-modal max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl shadow-black/20 backdrop-blur-xl dark:shadow-black/40"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
             <div><TasklyLogo/><h2 id="add-client-title" className="mt-3 text-lg font-semibold">Add a client</h2></div>
                <p className="mt-2 text-[12.5px] text-[var(--muted-foreground)]">
                  Add a new client to your workspace.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close add client dialog"
                onClick={onClose}>
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={submit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="client-name" className="mb-1.5 block text-[12.5px] font-medium text-[var(--foreground)]">
                  Client Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="client-name"
                  {...register("name")}
                  type="text"
                  autoFocus
                  placeholder="e.g. Sophia Andreou"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] transition-colors focus:border-blue-500/40 focus:outline-none"
                />
                {errors.name && (
                  <p className="mt-1 text-[12px] text-rose-500 dark:text-rose-400">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="client-company" className="mb-1.5 block text-[12.5px] font-medium text-[var(--foreground)]">
                  Company Name
                </label>
                <input
                  id="client-company"
                  {...register("company")}
                  type="text"
                  placeholder="e.g. Meridian Studio"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] transition-colors focus:border-blue-500/40 focus:outline-none"
                />
                {errors.company && (
                  <p className="mt-1 text-[12px] text-rose-500 dark:text-rose-400">
                    {errors.company.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="client-email" className="mb-1.5 block text-[12.5px] font-medium text-[var(--foreground)]">
                    Email
                  </label>
                  <input
                    id="client-email"
                    {...register("email")}
                    type="email"
                    placeholder="client@company.com"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] transition-colors focus:border-blue-500/40 focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-[12px] text-rose-500 dark:text-rose-400">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="client-phone" className="mb-1.5 block text-[12.5px] font-medium text-[var(--foreground)]">
                    Phone Number
                  </label>
                  <input
                    id="client-phone"
                    {...register("phone")}
                    type="tel"
                    placeholder="+1 (415) 820-3341"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] transition-colors focus:border-blue-500/40 focus:outline-none"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-[12px] text-rose-500 dark:text-rose-400">
                      {errors.phone.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="client-address" className="mb-1.5 block text-[12.5px] font-medium text-[var(--foreground)]">
                  Address
                </label>
                <input
                  id="client-address"
                  {...register("address")}
                  type="text"
                  placeholder="123 Market St, San Francisco, CA"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] transition-colors focus:border-blue-500/40 focus:outline-none"
                />
                {errors.address && (
                  <p className="mt-1 text-[12px] text-rose-500 dark:text-rose-400">
                    {errors.address.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="client-notes" className="mb-1.5 block text-[12.5px] font-medium text-[var(--foreground)]">
                  Notes
                </label>
                <textarea
                  id="client-notes"
                  {...register("notes")}
                  rows={3}
                  placeholder="Any additional context about this client..."
                  className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] transition-colors focus:border-blue-500/40 focus:outline-none"
                />
                {errors.notes && (
                  <p className="mt-1 text-[12px] text-rose-500 dark:text-rose-400">
                    {errors.notes.message}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="rounded-xl px-4 py-2.5 text-[13px] font-medium text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-50"
                >
                  Cancel
                </button>
                <motion.button
                  whileHover={{ y: isSubmitting ? 0 : -1 }}
                  whileTap={{ scale: isSubmitting ? 1 : 0.97 }}
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-400 px-4 py-2.5 text-[13px] font-medium text-white shadow-md shadow-blue-500/20 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting && <Loader2 className="h-[14px] w-[14px] animate-spin" />}
                  {isSubmitting ? "Saving..." : "Save Client"}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}