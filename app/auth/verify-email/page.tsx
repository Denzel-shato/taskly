"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  sendEmailVerification,
  signOut,
} from "firebase/auth";

import { auth } from "@/app/lib/firebase/client";

export default function VerifyEmailPage() {
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [checking, setChecking] = useState(true);

  // AUTO CHECK EMAIL VERIFICATION
  useEffect(() => {
    const interval = setInterval(async () => {
      const user = auth.currentUser;

      if (!user) return;

      await user.reload();

      if (user.emailVerified) {
        clearInterval(interval);

        router.replace(
          "/auth/complete-onboarding"
        );
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [router]);

  // RESEND EMAIL
  const resendEmail = async () => {
    const user = auth.currentUser;

    if (!user) return;

    try {
      setSending(true);
      await sendEmailVerification(user);
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  // OPTIONAL: logout button (clean UX)
  const handleLogout = async () => {
    await signOut(auth);
    router.push("/auth/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#07070e] px-6">
      <div className="max-w-md w-full text-center space-y-6">

        {/* Icon */}
        <div className="w-14 h-14 mx-auto rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
          <span className="text-cyan-400 text-xl">
            ✉️
          </span>
        </div>

        {/* Title */}
        <h1 className="text-xl font-semibold text-white">
          Verify your email
        </h1>

        {/* Description */}
        <p className="text-sm text-zinc-400 leading-relaxed">
          We sent a verification link to your email.
          <br />
          Click the link to continue.
        </p>

        {/* Status */}
        <p className="text-xs text-zinc-500">
          Waiting for verification...
        </p>

        {/* Buttons */}
        <div className="flex flex-col gap-3 pt-2">
          <button
            onClick={resendEmail}
            disabled={sending}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-white hover:bg-white/10 transition"
          >
            {sending
              ? "Sending..."
              : "Resend email"}
          </button>

          <button
            onClick={handleLogout}
            className="text-xs text-zinc-500 hover:text-zinc-300 transition"
          >
            Back to login
          </button>
        </div>

        {/* subtle loader */}
        <div className="pt-4">
          <div className="w-4 h-4 mx-auto border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
        </div>
      </div>
      <button
  onClick={async () => {
    await sendEmailVerification(auth.currentUser!);
    console.log("resent");
  }}
>
  Test resend
</button>
    </div>
  );
}