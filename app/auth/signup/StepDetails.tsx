"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  User,
} from "lucide-react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Input from "../Input";
import { Role } from "../RoleSelector";

import { TEAM_SIZES } from "./constance";
import { FormData } from "./types";

import { signupSchema , SignupSchema } from "@/app/lib/validations/auth";

import { useRouter } from "next/navigation";
import { signup } from "@/app/lib/auth/signupUser";
import { Sign } from "crypto";

interface StepDetailsProps {
  role: Role;
  form: FormData;
  onChange: (key: keyof FormData, value: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function StepDetails({
  role,
  onNext,
  onBack,
}: StepDetailsProps) {
  const [loading, setLoading] = useState(false);
  const [firebaseError, setFirebaseError] = useState("");


  const router = useRouter();

  const {
    register, handleSubmit, formState: { errors }, watch,} = useForm<FormData>({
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

   console.log('Success',data)

    try {
      await signup({
        email: data.email.trim().toLocaleLowerCase(),
        password: data.password.trim(),
        fullName: data.fullName.trim(),

        accountType: role,

        companyName: data.companyName,
        teamSize: data.teamSize,
      });
    console.log(data);
      router.push("/auth/verify-email");
    } catch (error :any) {
      setFirebaseError(error.message);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-7">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-5 h-5 rounded-lg bg-gradient-to-br from-cyan-600/20 to-indigo-600/20 flex items-center justify-center">
            {isAgency ? (
              <Building2
                className="w-3 h-3 text-cyan-400"
                strokeWidth={2}
              />
            ) : (
              <User
                className="w-3 h-3 text-indigo-400"
                strokeWidth={2}
              />
            )}
          </div>

          <span className="text-[11px] font-semibold text-zinc-600 uppercase tracking-widest">
            {isAgency
              ? "Agency account"
              : "Client account"}
          </span>
        </div>

        <h2 className="text-[22px] font-semibold text-foreground dark:text-white/90 tracking-[-0.3px] leading-snug">
          Set up your account
        </h2>

        <p className="text-sm text-muted-foreground dark:text-zinc-500 mt-1.5 leading-relaxed">
          {isAgency
            ? "Tell us about you and your team."
            : "A few details and you're in."}
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit ,onError)}
        className="flex flex-col gap-[14px]"
      >
        <Input
          label="Full name"
          type="text"
          placeholder="Alex Johnson"
          autoComplete="name"
          error={errors.fullName?.message}
          {...register("fullName")}
        />

        <Input
          label="Email address"
          type="email"
          placeholder="you@company.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          label="Password"
          type="password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          hint="Use 8+ characters with a mix of letters and numbers."
          error={errors.password?.message}
          {...register("password")}
        />

        {isAgency && (
          <>
            <Input
              label="Company name"
              type="text"
              placeholder="Acme Creative Studio"
              error={errors.companyName?.message}
              {...register("companyName")}
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-medium text-zinc-700 dark:text-zinc-300 tracking-wide">
                Team size{" "}
                <span className="text-zinc-500 dark:text-zinc-500 font-normal">
                  (optional)
                </span>
              </label>

              <select
                {...register("teamSize")}
                className="
                  w-full
                  px-4
                  py-[11px]
                  rounded-xl
                  text-sm

                  bg-white
                  dark:bg-white/[0.03]

                  text-zinc-900
                  dark:text-white/80

                  border
                  border-zinc-300
                  dark:border-white/[0.08]

                  shadow-sm
                  dark:shadow-none

                  outline-none

                  transition-all
                  duration-200

                  hover:border-zinc-400
                  dark:hover:border-white/[0.12]

                  focus:border-cyan-500
                  focus:ring-2
                  focus:ring-cyan-500/15

                  appearance-none
                  cursor-pointer
                "
                style={{
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")",
                  backgroundRepeat: "no-repeat",
                  backgroundPosition:
                    "right 14px center",
                }}
              >
                <option value="">
                  Select team size...
                </option>

                {TEAM_SIZES.map((size) => (
                  <option
                    key={size}
                    value={size}
                  >
                    {size}
                  </option>
                ))}
              </select>

              {errors.teamSize && (
                <p className="flex items-center gap-1.5 text-[12px] text-rose-500 dark:text-rose-400">
                  <span className="w-1 h-1 rounded-full bg-rose-500 dark:bg-rose-400 flex-shrink-0" />
                  {errors.teamSize.message}
                </p>
              )}
            </div>
          </>
        )}

        <Input
          label="Confirm password"
          type="password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <div className="flex gap-2.5 mt-1">
          <motion.button
            type="button"
            onClick={onBack}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            transition={{
              duration: 0.15,
            }}
            className="
              flex items-center justify-center
              px-3.5 py-[11px]
              rounded-xl
              text-zinc-600 hover:text-zinc-300
              hover:bg-white/[0.04]
              transition-all duration-200
            "
          >
            <ArrowLeft className="w-4 h-4" />
          </motion.button>

          <motion.button
            type="submit"
            disabled={loading}
            whileHover={
              !loading ? { y: -1 } : {}
            }
            whileTap={
              !loading ? { scale: 0.985 } : {}
            }
            transition={{
              duration: 0.15,
            }}
            className="
              flex-1 flex items-center justify-center gap-2
              px-5 py-[11px]
              rounded-xl
              text-sm
              font-semibold
              text-white
              bg-cyan-600
              hover:bg-cyan-500
              transition-all duration-200
              disabled:opacity-40
              disabled:cursor-not-allowed
            "
            style={{
              boxShadow:
                "0 1px 2px rgba(0,0,0,0.5), 0 0 0 1px rgba(6,182,212,0.3), 0 4px 24px -4px rgba(6,182,212,0.5)",
            }}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-[15px] h-[15px] rounded-full border-[1.5px] border-white/20 border-t-white animate-spin" />
                Creating…
              </span>
            ) : (
              <span className="flex items-center gap-2">
                Create account 
                <ArrowRight className="w-4 h-4" />
              </span>
            )}
          </motion.button>
        </div>
        {firebaseError && (
      <motion.div
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="flex items-start gap-2.5 rounded-xl bg-destructive/10 px-4 py-3"
      >
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
        <p className="text-sm text-destructive text-red-500 ">
          {firebaseError}
        </p>
      </motion.div>
    )}
      </form>
    </div>
  );
}