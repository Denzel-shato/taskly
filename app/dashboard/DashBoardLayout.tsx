"use client";

import { useState, type ReactNode } from "react";
// import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

interface DashboardLayoutProps {
  children: ReactNode;
  pageTitle: string;
  breadcrumb: string[];
}

export default function DashboardLayout({
  children,
  pageTitle,
  breadcrumb,
}: DashboardLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      {/* Ambient background glows — decorative, intentionally fixed colors */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-[480px] w-[480px] rounded-full bg-blue-600/[0.08] blur-[120px]" />
        <div className="absolute top-1/3 -right-32 h-[420px] w-[420px] rounded-full bg-cyan-500/[0.07] blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 h-[360px] w-[360px] rounded-full bg-blue-500/[0.05] blur-[110px]" />
        <div
          className="absolute inset-0 opacity-[0.4]"
          style={{
            backgroundImage:
              "linear-gradient(var(--grid-line) 1px,transparent 1px),linear-gradient(90deg,var(--grid-line) 1px,transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>

      <div className="relative z-10 flex">
        {/* <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} /> */}

        <div className="flex min-h-screen flex-1 flex-col">
          <Navbar
            pageTitle={pageTitle}
            breadcrumb={breadcrumb}
            onMenuClick={() => setMobileOpen(true)}
          />
          <main className="flex-1 px-5 py-6 lg:px-8 lg:py-8">{children}</main>
        </div>
      </div>
    </div>
  );
}