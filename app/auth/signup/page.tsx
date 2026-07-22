"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Layers,
  ArrowRight,
  ArrowLeft,
  Check,
  Building2,
  User,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import Input from "../Input";
import RoleSelector, { Role } from "../RoleSelector";
import StepIndicator from "./StepIndicator";
import { FormData } from "./types";
import { slideVariants } from "./slideVariants";
import StepRole from "./StepRole";
import StepConfirm from "./StepConfirm";
import StepDetails from "./StepDetails";
import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { auth } from "@/app/lib/firebase/client";

const TEAM_SIZES = [
  "Just me",
  "2–5 people",
  "6–15 people",
  "16–50 people",
  "50+ people",
];

/* ─────────── Main signup page ─────────── */

export default function SignupPage() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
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
    setDir(1);
    setStep((s) => s + 1);
  };

  const goBack = () => {
    setDir(-1);
    setStep((s) => s - 1);
  };

  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-5 py-5">
      <div className="w-full max-w-[440px]">
        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl border border-border bg-card overflow-hidden"
        >
          <div className="px-8  pt-8 pb-7">
            <StepIndicator current={step} />

            {/* Animated step content */}
            <div className="relative overflow-hidden min-h-[300px]">
              <AnimatePresence custom={dir} mode="wait">
                <motion.div
                  key={step}
                  custom={dir}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                >
                  {step === 0 && (
                    <StepRole
                      selected={role}
                      onSelect={setRole}
                      onNext={goNext}
                    />
                  )}
                  {step === 1 && role && (
                    <StepDetails
                      role={role}
                      form={form}
                      onChange={updateForm}
                      onNext={goNext}
                      onBack={goBack}
                    />
                  )}
                  {step === 2 && role && <StepConfirm role={role} />}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Footer — hidden on confirmation step */}
          {step < 2 && (
            <div className="px-8 py-4 border-t border-border flex items-center justify-center">
              <p className="text-[13px] text-muted-foreground">
                Already have an account?{" "}
                <Link
                  href="/auth/login"
                  className="text-foreground hover:opacity-80 transition-opacity duration-200 font-medium"
                >
                  Sign in
                </Link>
              </p>
            </div>
          )}
        </motion.div>

        {/* Terms */}
        {step < 2 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="text-center text-[11px] text-muted-foreground mt-6 leading-relaxed"
          >
            By continuing, you agree to Taskly's{" "}
            <Link
              href="/terms"
              className="underline underline-offset-2 hover:text-foreground transition-colors"
            >
              Terms
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy"
              className="underline underline-offset-2 hover:text-foreground transition-colors"
            >
              Privacy Policy
            </Link>
          </motion.p>
        )}
      </div>
    </main>
  );
}
