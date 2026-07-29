"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Loader2 } from "lucide-react";
import { sendEmailVerification, signOut } from "firebase/auth";

import { auth } from "@/app/lib/firebase/client";

export default function VerifyEmailPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [resendError, setResendError] = useState("");
  const [resendSuccess, setResendSuccess] = useState(false);

  // Redirect anyone who lands here without a session — otherwise the
  // interval below just silently no-ops forever and both buttons do
  // nothing when clicked.
  useEffect(() => {
    if (!auth.currentUser) {
      router.replace("/auth/login");
      return;
    }
    setEmail(auth.currentUser.email ?? "");
  }, [router]);

  // Auto-detect verification: check immediately on mount, then poll.
  useEffect(() => {
    let cancelled = false;

    const checkVerified = async () => {
      const user = auth.currentUser;
      if (!user) return;

      await user.reload();

      if (!cancelled && user.emailVerified) {
        router.replace("/auth/complete-onboarding");
      }
    };

    checkVerified();
    const interval = setInterval(checkVerified, 3000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [router]);

  const resendEmail = async () => {
    const user = auth.currentUser;
    if (!user) return;

    setSending(true);
    setResendError("");
    setResendSuccess(false);

    try {
      await sendEmailVerification(user);
      setResendSuccess(true);
    } catch (err: any) {
      if (err.code === "auth/too-many-requests") {
        setResendError(
          "Too many attempts — please wait a bit before trying again."
        );
      } else {
        setResendError("Couldn't resend the email. Please try again.");
      }
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/auth/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6">
      <div className="max-w-sm w-full">
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          {/* Icon */}
          <div className="w-11 h-11 mx-auto rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-5">
            <Mail className="w-5 h-5 text-cyan-500" strokeWidth={1.9} />
          </div>

          {/* Title */}
          <h1 className="text-lg font-semibold text-foreground mb-2">
            Verify your email
          </h1>

          {/* Description */}
          <p className="text-sm text-muted-foreground leading-relaxed mb-6">
            We sent a verification link to
            {email ? (
              <>
                {" "}
                <span className="text-foreground font-medium">{email}</span>
              </>
            ) : (
              " your email"
            )}
            . Click the link to continue. Check your spam if you can't find it.
          </p>

          {/* Status */}
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground mb-6">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Waiting for verification…
          </div>

          {/* Resend feedback */}
          {resendSuccess && (
            <p className="text-xs text-emerald-500 mb-4">
              Verification email resent — check your inbox
            </p>
          )}
          {resendError && (
            <p className="text-xs text-destructive mb-4">{resendError}</p>
          )}

          {/* Buttons */}
          <div className="flex flex-col gap-3">
            <button
              onClick={resendEmail}
              disabled={sending}
              className="px-4 py-2.5 rounded-xl border border-border bg-background text-sm font-medium text-foreground hover:bg-muted transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sending ? "Sending…" : "Resend email"}
            </button>

            <button
              onClick={handleLogout}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors duration-200"
            >
              Back to login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
