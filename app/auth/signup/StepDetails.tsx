"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/app/components/taskly/primitives/Button";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Input from "../Input";
import { Role } from "../RoleSelector";

import { TEAM_SIZES } from "./constance";
import { FormData } from "./types";

import { signupSchema } from "@/app/lib/validations/auth";

import { useRouter } from "next/navigation";
import { signup } from "@/app/lib/auth/signupUser";

interface StepDetailsProps {
  role: Role;
  form: FormData;
  onChange: (key: keyof FormData, value: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function StepDetails({
  role,
  onBack,
}: StepDetailsProps) {
  const [loading, setLoading] = useState(false);
  const [firebaseError, setFirebaseError] = useState("");


  const router = useRouter();

  const {
    register, handleSubmit, formState: { errors },} = useForm<FormData>({
    resolver: zodResolver(signupSchema),
    mode: "onBlur",
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      companyName: "",
      teamSize: "",
    },
  });

  const isAgency = role === "agency";

const onError = (errors: any) => {
  console.log('Failed to Send ',errors);
}
  const onSubmit = async (data: FormData) => {
    setLoading(true);


    try {
      await signup({
        email: data.email.trim().toLocaleLowerCase(),
        password: data.password.trim(),
        fullName: data.fullName.trim(),

        accountType: role,

        companyName: data.companyName,
        teamSize: data.teamSize,
      });
      router.push("/auth/verify-email");
    } catch (error :any) {
      setFirebaseError(error.message);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1>Set up your account</h1>
      <p className="taskly-entry-intro">{isAgency ? "Create your agency workspace." : "Create your client account."} You will verify your email next.</p>
      <form onSubmit={handleSubmit(onSubmit, onError)} className="taskly-auth-form">
        <Input label="Full name" autoComplete="name" placeholder="Alex Johnson" error={errors.fullName?.message} {...register("fullName")} />
        <Input label="Email address" type="email" autoComplete="email" placeholder="you@company.com" error={errors.email?.message} {...register("email")} />
        <Input label="Password" type="password" autoComplete="new-password" placeholder="At least 8 characters" hint="Include uppercase and lowercase letters and a number." error={errors.password?.message} {...register("password")} />
        {isAgency && <>
          <Input label="Company name" placeholder="Acme Creative Studio" error={errors.companyName?.message} {...register("companyName")} />
          <div className="taskly-auth-field">
            <label htmlFor="signup-team-size">Team size (optional)</label>
            <select id="signup-team-size" className="taskly-field__input" {...register("teamSize")} aria-invalid={Boolean(errors.teamSize)} aria-describedby={errors.teamSize ? "signup-team-error" : undefined}>
              <option value="">Select team size...</option>
              {TEAM_SIZES.map(size => <option key={size} value={size}>{size}</option>)}
            </select>
            {errors.teamSize && <p id="signup-team-error" className="taskly-auth-error">{errors.teamSize.message}</p>}
          </div>
        </>}
        <Input label="Confirm password" type="password" autoComplete="new-password" placeholder="Re-enter your password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />
        {firebaseError && <p role="alert" className="taskly-auth-error taskly-auth-feedback">{firebaseError}</p>}
        <Button type="submit" disabled={loading} className="taskly-entry-submit">{loading ? "Creating…" : <>Create account <ArrowRight size={16} aria-hidden="true" /></>}</Button>
        <Button variant="quiet" onClick={onBack} disabled={loading}>Back</Button>
      </form>
    </>
  );
}
