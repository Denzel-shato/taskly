"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/app/components/taskly/primitives/Button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signInWithEmailAndPassword, onAuthStateChanged } from "firebase/auth";

import Input from "../Input";
import { loginSchema, LoginSchema } from "./auth";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [firebaseError, setFirebaseError] = useState("");

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;

    import("@/app/lib/firebase/client")
      .then(({ auth }) => {
        if (cancelled) return;
        unsubscribe = onAuthStateChanged(auth, (user) => {
          if (user) router.replace("/dashboard");
        });
      })
      .catch((error) => {
        // Firebase configuration is only required for authentication actions.
        // Keep the public login screen renderable during static prerendering.
        console.error("Unable to initialise Firebase authentication.", error);
      });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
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
      const { auth } = await import("@/app/lib/firebase/client");
      await signInWithEmailAndPassword(auth, data.email, data.password);
      router.push("/dashboard");
    } catch (err: any) {
      if (err?.code === "auth/invalid-credential") {
        setFirebaseError("Incorrect email or password.");
      } else if (err?.code === "auth/too-many-requests") {
        setFirebaseError("Too many attempts. Try again later.");
      } else if (err?.message?.includes("Missing required Firebase environment variables")) {
        setFirebaseError("Sign-in is temporarily unavailable. Please try again later.");
      } else {
        setFirebaseError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="taskly-entry-panel" aria-labelledby="login-title">
      <p className="taskly-eyebrow">Your workspace</p>
      <h1 id="login-title">Welcome back to Taskly</h1>
      <p className="taskly-entry-intro">Sign in to pick up where you left off.</p>
      <form onSubmit={handleSubmit(onSubmit)} className="taskly-auth-form">
        <Input label="Email" type="email" autoComplete="email" placeholder="you@company.com" error={errors.email?.message} {...register("email")} />
        <Input label="Password" type="password" autoComplete="current-password" placeholder="Enter your password" error={errors.password?.message} {...register("password")} />
        {firebaseError && <p role="alert" className="taskly-auth-error taskly-auth-feedback">{firebaseError}</p>}
        <Button type="submit" disabled={loading} className="taskly-entry-submit">
          {loading ? "Signing in…" : <>Sign in <ArrowRight size={16} aria-hidden="true" /></>}
        </Button>
      </form>
      <p className="taskly-entry-alternative">New to Taskly? <Link href="/auth/signup">Create an account</Link></p>
    </section>
  );
}
