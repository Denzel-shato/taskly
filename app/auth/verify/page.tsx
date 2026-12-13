"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";

import { doc, getDoc, updateDoc, deleteDoc } from "firebase/firestore";

import { db } from "@/app/lib/firebase/client";

function VerifyContent() {
  const params = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const verify = async () => {
      const token = params.get("token");

      if (!token) {
        router.replace("/auth/login");
        return;
      }

      const tokenRef = doc(db, "emailVerificationTokens", token);

      const tokenSnap = await getDoc(tokenRef);

      if (!tokenSnap.exists()) {
        router.replace("/auth/login");
        return;
      }

      const { uid } = tokenSnap.data();

      await updateDoc(doc(db, "users", uid), {
        emailVerified: true,
      });

      await deleteDoc(tokenRef);

      router.replace("/dashboard");
    };

    verify();
  }, [params, router]);

  return (
    <section className="taskly-entry-panel"><h1>Verifying your email</h1><p className="taskly-entry-intro" role="status">Checking your verification link before continuing.</p></section>
  );
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <section className="taskly-entry-panel"><h1>Verifying your email</h1><p role="status">Checking your verification link.</p></section>
      }
    >
      <VerifyContent />
    </Suspense>
  );
}
