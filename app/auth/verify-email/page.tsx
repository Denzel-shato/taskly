"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/app/components/taskly/primitives/Button";
import { sendEmailVerification, signOut } from "firebase/auth";

export default function VerifyEmailPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [resendError, setResendError] = useState("");
  const [resendSuccess, setResendSuccess] = useState(false);

  useEffect(() => {
    let cancelled = false;
    import("@/app/lib/firebase/client")
      .then(({ auth }) => {
        if (cancelled) return;
        const user = auth.currentUser;
        if (!user) {
          router.replace("/auth/login");
          return;
        }
        setEmail(user.email ?? "");
      })
      .catch((error) => {
        console.error("Unable to initialise Firebase authentication.", error);
        if (!cancelled) router.replace("/auth/login");
      });
    return () => { cancelled = true; };
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    let interval: ReturnType<typeof setInterval> | undefined;

    const checkVerified = async () => {
      try {
        const { auth } = await import("@/app/lib/firebase/client");
        const user = auth.currentUser;
        if (!user) return;
        await user.reload();
        if (!cancelled && user.emailVerified) {
          router.replace("/auth/complete-onboarding");
        }
      } catch (error) {
        console.error("Unable to check email verification status.", error);
      }
    };

    checkVerified();
    interval = setInterval(checkVerified, 3000);

    return () => {
      cancelled = true;
      if (interval) clearInterval(interval);
    };
  }, [router]);

  const resendEmail = async () => {
    setSending(true);
    setResendError("");
    setResendSuccess(false);
    try {
      const { auth } = await import("@/app/lib/firebase/client");
      const user = auth.currentUser;
      if (!user) {
        router.replace("/auth/login");
        return;
      }
      await sendEmailVerification(user);
      setResendSuccess(true);
    } catch (err: any) {
      if (err.code === "auth/too-many-requests") {
        setResendError("Too many attempts — please wait a bit before trying again.");
      } else {
        setResendError("Couldn't resend the email. Please try again.");
      }
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const handleLogout = async () => {
    try {
      const { auth } = await import("@/app/lib/firebase/client");
      await signOut(auth);
      router.push("/auth/login");
    } catch (error) {
      console.error("Unable to sign out.", error);
      router.replace("/auth/login");
    }
  };

  return (
    <section className="taskly-entry-panel" aria-labelledby="verify-title">
      <p className="taskly-eyebrow">Step 3 of 3 · Email verification</p>
      <h1 id="verify-title">Verify your email</h1>
      <p className="taskly-entry-intro">We sent a verification link to <strong>{email || "your email address"}</strong>. Open the link to continue. Check your spam folder if you cannot find it.</p>
      <p className="taskly-auth-feedback" role="status">Waiting for verification. This page checks automatically.</p>
      {resendSuccess && <p className="taskly-auth-feedback" role="status">Verification email resent. Check your inbox.</p>}
      {resendError && <p className="taskly-auth-error" role="alert">{resendError}</p>}
      <Button onClick={resendEmail} disabled={sending} className="taskly-entry-submit">{sending ? "Sending…" : "Resend email"}</Button>
      <Button onClick={handleLogout} variant="quiet" className="taskly-entry-submit">Back to login</Button>
    </section>
  );
}
