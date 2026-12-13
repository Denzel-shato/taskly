"use client";

import { useState } from "react";
import Link from "next/link";
import type { Role } from "../RoleSelector";
import StepIndicator from "./StepIndicator";
import { FormData } from "./types";
import StepRole from "./StepRole";
import StepConfirm from "./StepConfirm";
import StepDetails from "./StepDetails";
import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { auth } from "@/app/lib/firebase/client";


/* ─────────── Main signup page ─────────── */

export default function SignupPage() {
  const [step, setStep] = useState(0);
  const [role, setRole] = useState<Role | null>(null);
  const [form, setForm] = useState<FormData>({
    fullName: "",
    email: "",
    password: "",
    companyName: "",
    teamSize: "",
    confirmPassword: "",
  });

  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.replace("/dashboard");
      }
    });
    return unsubscribe;
  }, [router]);

  const updateForm = (key: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const goNext = () => {
    setStep((s) => s + 1);
  };

  const goBack = () => {
    setStep((s) => s - 1);
  };

  return (
    <section className="taskly-entry-panel taskly-entry-panel--wide" aria-label="Create an account">
      <p className="taskly-eyebrow">Create an account</p>
      <StepIndicator current={step} />
      {step === 0 && <StepRole selected={role} onSelect={setRole} onNext={goNext} />}
      {step === 1 && role && <StepDetails role={role} form={form} onChange={updateForm} onNext={goNext} onBack={goBack} />}
      {step === 2 && role && <StepConfirm role={role} />}
      {step < 2 && <p className="taskly-entry-alternative">Already have an account? <Link href="/auth/login">Sign in</Link></p>}
    </section>
  );
}
