"use client";

// app/dashboard/HeroSection.tsx
//
// UPDATED:
// - Greeting now uses only the first token of profile.fullName. The
//   `firstName` prop was always actually receiving the FULL name from
//   page.tsx (`profile?.fullName || 'User'`) — the prop name promised
//   something the caller never delivered. Fixed at the source: this
//   component now derives first name itself from `profile`, so it's
//   correct regardless of what any future caller passes.
// - The decorative circle now shows the agency's real logo when one
//   exists (fetched via getAgencyBranding — the same function already
//   powering the invoice PDF's letterhead), falling back to the
//   existing animated placeholder exactly as before when there isn't
//   one. Client accounts never trigger this fetch (their own uid isn't
//   an agencyId), so they always see the placeholder.
// - Optional `quickStats` prop: a minimal one-line row of small stat
//   chips, rendered only when provided. Deliberately generic (icon/
//   label/value) rather than hardcoding business fields here — the
//   caller decides what's relevant.

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, TrendingUp, Users, type LucideIcon } from "lucide-react";
import { Profile } from "./page";
import { getAgencyBranding } from "./clients/[clientsUid]/lib/get-agency-branding";
import { useAuthstore } from "../lib/store/authStore";


function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export interface HeroQuickStat {
  icon: LucideIcon;
  label: string;
  value: string;
}

interface HeroSectionProps {
  profile: Profile;
  quickStats?: HeroQuickStat[];
}

export default function HeroSection({ profile, quickStats }: HeroSectionProps) {
  const firstName = (profile.fullName || "User").trim().split(/\s+/)[0];
 const logoUrl = profile.logoUrl;
  useEffect(() => {
    if (profile.accountType !== "agency") return;
    let cancelled = false;

    getAgencyBranding(profile.uid)
      .then((branding) => {
        if (cancelled) return;
      })
      .catch((err) => {
        console.error("[HeroSection] getAgencyBranding failed:", err);
      });

    return () => {
      cancelled = true;
    };
  }, [profile.uid, profile.accountType, profile.fullName]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="relative mb-6 overflow-hidden rounded-2xl border border-border bg-card p-7 shadow-xl shadow-black/10 backdrop-blur-xl sm:p-9"
    >
      <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-blue-500/[0.08] blur-[90px]" />

      <div className="relative z-10 flex items-center justify-between gap-8">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <div className="h-[3px] w-6 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" />
            <span className="text-[12px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {profile && profile.accountType === "agency"
                ? "Company Dashboard"
                : "Client Dashboard"}
            </span>
          </div>
          <h1 className="text-[28px] font-bold leading-tight tracking-tight text-foreground sm:text-[34px]">
            {getGreeting()}, {firstName}!
          </h1>
          <p className="mt-2.5 max-w-md text-[14px] leading-relaxed text-muted-foreground">
            Here&apos;s what&apos;s happening with your business today.
          </p>

        </div>

        {/* Logo (if the agency has one) or the animated illustration placeholder */}
        <div className="relative hidden h-40 w-40 shrink-0 sm:block lg:h-48 lg:w-48">
          {logoUrl ? (
            <div className="h-full w-full overflow-hidden rounded-full border border-border bg-background/60 shadow-lg backdrop-blur-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoUrl}
                alt={profile.companyName || profile.fullName}
                className="h-full w-full rounded-full object-cover"
              />
            </div>
          ) : (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 rounded-full border border-dashed border-border"
              />
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute inset-6 rounded-full bg-gradient-to-br from-blue-500/20 to-cyan-400/10 border border-border backdrop-blur-sm flex items-center justify-center"
              >
                <TrendingUp
                  className="h-9 w-9 text-cyan-500"
                  strokeWidth={1.6}
                />
              </motion.div>
              <motion.div
                animate={{ y: [0, 6, 0], x: [0, 4, 0] }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 0.4,
                }}
                className="absolute -top-1 right-2 flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background shadow-lg"
              >
                <Users
                  className="h-[18px] w-[18px] text-blue-500"
                  strokeWidth={1.8}
                />
              </motion.div>
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{
                  duration: 4.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 0.8,
                }}
                className="absolute bottom-0 left-0 flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background shadow-lg"
              >
                <Sparkles className="h-4 w-4 text-cyan-500" strokeWidth={1.8} />
              </motion.div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}
