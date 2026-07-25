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
    <div className="min-h-screen flex items-center justify-center">
      <h2 className="text-xl font-semibold">Verifying your email...</h2>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <h2 className="text-xl font-semibold">Verifying your email...</h2>
        </div>
      }
    >
      <VerifyContent />
    </Suspense>
  );
}
