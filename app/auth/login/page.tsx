"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/app/components/taskly/primitives/Button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signInWithEmailAndPassword } from "firebase/auth";

import Input from "../Input";
import { auth } from "@/app/lib/firebase/client";
import { loginSchema, LoginSchema } from "./auth";

import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";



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
