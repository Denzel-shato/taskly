"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, updateDoc } from "firebase/firestore";
import { Button } from "@/app/components/taskly/primitives/Button";

export default function CompleteOnboardingPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const finish = async () => {
      // Firebase is only needed after this page mounts in the browser.
      // Importing the client during module evaluation makes Next.js attempt
      // to initialise Firebase while prerendering this route at build time.
      const { auth, db } = await import("@/app/lib/firebase/client");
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

    finish().catch((err) => {
      console.error(err);
      if (!cancelled) {
        setError("Something went wrong setting up your account. Please try again.");
      }
    });

    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <section className="taskly-entry-panel" aria-labelledby="setup-title">
      <p className="taskly-eyebrow">Account setup</p>
      <h1 id="setup-title">{error ? "Setup interrupted" : "Setting up your workspace"}</h1>
      {error ? <>
        <p role="alert" className="taskly-auth-error taskly-auth-feedback">{error}</p>
        <Button className="taskly-entry-submit" onClick={() => window.location.reload()}>Try again</Button>
      </> : <p role="status" className="taskly-entry-intro">Your account is being prepared. You will be taken to your workspace when setup is complete.</p>}
    </section>
  );
}
