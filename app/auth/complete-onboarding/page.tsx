"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, updateDoc } from "firebase/firestore";
import { auth, db } from "@/app/lib/firebase/client";

export default function CompleteOnboardingPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const finish = async () => {
      const user = auth.currentUser;

      if (!user) {
        router.replace("/auth/login");
        return;
      }

      // Reload rather than trust a cached token — this page can be hit
      // right after the verify-email redirect fires, so the freshest
      // state matters here too.
      await user.reload();

      if (!user.emailVerified) {
        router.replace("/auth/verify-email");
        return;
      }

      try {
        await updateDoc(doc(db, "users", user.uid), {
          profileCompleted: true,
        });

        if (!cancelled) {
          router.replace("/dashboard");
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setError(
            "Something went wrong setting up your account. Please try again."
          );
        }
      }
    };

    finish();

    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#07070e] px-6">
      <div className="max-w-md w-full text-center space-y-6">
        {error ? (
          <>
            <p className="text-sm text-rose-400">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-white hover:bg-white/10 transition"
            >
              Try again
            </button>
          </>
        ) : (
          <>
            <div className="w-4 h-4 mx-auto border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
            <p className="text-sm text-zinc-400">Setting up your workspace…</p>
          </>
        )}
      </div>
    </div>
  );
}
