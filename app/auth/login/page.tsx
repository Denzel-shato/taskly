"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Layers, ArrowRight, AlertCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signInWithEmailAndPassword } from "firebase/auth";

import Input from "../Input";
import { auth } from "@/app/lib/firebase/client";
import { loginSchema, LoginSchema } from "./auth";

import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";


// Single brand blue used consistently across both panels
const BLUE = "#06b6d4";

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
};

const AVATARS = ["J", "A", "M"] as const;


export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [firebaseError, setFirebaseError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.replace("/dashboard");
      }
    });

    return unsubscribe;
  }, [router]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: LoginSchema) => {
    setFirebaseError("");
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);
      router.push("/dashboard");
    } catch (err: any) {
      switch (err.code) {
        case "auth/invalid-credential":
          setFirebaseError("Incorrect email or password.");
          break;
        case "auth/too-many-requests":
          setFirebaseError("Too many attempts. Try again later.");
          break;
        default:
          setFirebaseError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen ">

      {/* ── Subtle grid ── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.018) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.018) 1px, transparent 1px)",
          backgroundSize: "52px 52px",
        }}
      />

      {/* ── Radial glow — top center ── */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, rgba(6,182,212,0.06) 0%, rgba(99,102,241,0.04) 45%, transparent 70%)",
        }}
      />

      {/* ── Subtle ambient — bottom right ── */}
      <div
        className="absolute bottom-0 right-0 w-[500px] h-[400px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 100% 100%, rgba(99,102,241,0.04) 0%, transparent 60%)",
        }}
      />

      {/* ─── Left: brand panel ─────────────────────────────────────────── */}
  

      {/* ─── Right: form panel ─────────────────────────────────────────── */}
      <div className="flex flex-col min-h-screen bg-background">

        {/* Mobile-only logo bar */}
        <div className="flex lg:hidden items-center gap-2.5 px-8 pt-8">
          <div
            className="h-8 w-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: BLUE }}
          >
            <Layers className="h-4 w-4 text-white" />
          </div>
          <span className="font-semibold text-[14px] text-foreground tracking-tight">
            Taskly
          </span>
        </div>

        {/* Centered form */}
        <div className="flex-1 flex items-center justify-center px-8 py-12">
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="w-full max-w-[360px]"
          >
            {/* Heading */}
            <motion.div variants={fadeUp} className="mb-9">
              <div
                className="w-7 h-[3px] rounded-full mb-7"
                style={{ backgroundColor: BLUE }}
              />
              <h1 className="text-[28px] font-bold tracking-tight text-foreground leading-snug">
                Welcome back To Taskly
              </h1>
              <p className="mt-2 text-[14px] text-muted-foreground">
                Sign in to continue to your workspace.
              </p>
            </motion.div>

            {/* Form fields */}
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="space-y-5">
                <motion.div variants={fadeUp}>
                  <Input
                    label="Email"
                    type="email"
                    placeholder="you@company.com"
                    error={errors.email?.message}
                    {...register("email")}
                  />
                </motion.div>

                <motion.div variants={fadeUp}>
                  <Input
                    label="Password"
                    type="password"
                    placeholder="Enter your password"
                    error={errors.password?.message}
                    {...register("password")}
                  />
                  <div className="mt-2.5 flex justify-end">
                    <Link
                      href="/auth/forgot-password"
                      className="text-[12px] text-muted-foreground transition-colors duration-200 hover:text-foreground"
                    >
                      Forgot password?
                    </Link>
                  </div>
                </motion.div>

                {/* Firebase error — no border, bg tint only */}
                {firebaseError && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="flex items-start gap-2.5 rounded-xl bg-destructive/[0.08] px-4 py-3"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                    <p className="text-[13px] text-red-500 text-destructive">{firebaseError}</p>
                  </motion.div>
                )}

                {/* Submit */}
                <motion.div variants={fadeUp} className="pt-1">
                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={!loading ? { y: -1 } : {}}
                    whileTap={!loading ? { scale: 0.98 } : {}}
                    style={{ backgroundColor: BLUE }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-[14px] font-semibold text-white shadow-sm transition-opacity duration-200 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <span className="h-[15px] w-[15px] animate-spin rounded-full border-2 border-white/25 border-t-white" />
                        Signing in…
                      </>
                    ) : (
                      <>
                        Sign in
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </motion.button>
                </motion.div>
              </div>
            </form>

            {/* Sign up link */}
            <motion.p
              variants={fadeUp}
              className="mt-8 text-center text-[13px] text-muted-foreground"
            >
              Don't have an account?{" "}
              <Link
                href="/auth/signup"
                className="font-semibold text-foreground transition-opacity duration-200 hover:opacity-60"
              >
                Create one
              </Link>
            </motion.p>
          </motion.div>
        </div>

        {/* Footer */}
        <div className="px-8 pb-8 text-center text-[11px] text-muted-foreground/40">
          <Link
            href="/terms"
            className="transition-colors hover:text-muted-foreground"
          >
            Terms
          </Link>
          {" · "}
          <Link
            href="/privacy"
            className="transition-colors hover:text-muted-foreground"
          >
            Privacy
          </Link>
          {" · "}
          <Link
            href="/security"
            className="transition-colors hover:text-muted-foreground"
          >
            Security
          </Link>
        </div>
      </div>
    </div>
  );
}