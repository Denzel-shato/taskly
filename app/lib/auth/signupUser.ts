import { auth, db } from "@/app/lib/firebase/client";
import { createUserWithEmailAndPassword } from "firebase/auth";
import {
  doc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

export interface SignupData {
  email: string;
  password: string;
  fullName: string;
  accountType: "agency" | "client";
  companyName?: string;
  teamSize?: string;
}

export async function signup({
  email,
  password,
  fullName,
  accountType,
  companyName,
  teamSize,
}: SignupData) {
  try {
    const cred = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    await setDoc(doc(db, "users", cred.user.uid), {
      uid: cred.user.uid,
      email,
      fullName,
      accountType,

      companyName:
        accountType === "agency"
          ? companyName ?? ""
          : null,

      teamSize:
        accountType === "agency"
          ? teamSize ?? ""
          : null,

      profileCompleted: false,
      createdAt: serverTimestamp(),
    });

    return cred.user;
  } catch (error: any) {
    switch (error.code) {
      case "auth/email-already-in-use":
        throw new Error(
          "An account with this email already exists."
        );

      case "auth/invalid-email":
        throw new Error(
          "Please enter a valid email address."
        );
        
      case "auth/network-request-failed":
        throw new Error(
          "Network error. Please check your internet connection."
        );

      case "auth/too-many-requests":
        throw new Error(
          "Too many attempts. Please try again later."
        );

      case "auth/operation-not-allowed":
        throw new Error(
          "Email/password sign up is currently unavailable."
        );

      default:
        throw new Error(
          "Something went wrong. Please try again."
        );
    }
  }
}

