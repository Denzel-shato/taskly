"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

// Styled like one of Taskly's own invoices rather than a generic SaaS
// pricing card — it's honest (free during beta) and it's a deliberate
// callback to a real feature, not a templated gradient-border card.
const lineItems = [
  { label: "Client & project management", price: "$0.00" },
  { label: "Invoicing", price: "$0.00" },
  { label: "Real-time messaging", price: "$0.00" },
  { label: "File sharing", price: "$0.00" },
];

export default function Pricing() {
  return (
    <section id="pricing" className="relative py-28 px-5" aria-label="Pricing">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <span className="badge mb-5 inline-flex">Pricing</span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl leading-tight mb-5 text-zinc-900 dark:text-white">
            Free during the beta.
          </h2>
          <p className="text-base text-zinc-600 dark:text-zinc-400 max-w-md mx-auto font-body">
            Paid plans will come later, once there&apos;s more to charge for. For
            now, everything&apos;s on the house.
          </p>
        </motion.div>

        {/* Invoice card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#0d0d14] overflow-hidden"
        >
          {/* Invoice header */}
          <div className="flex items-start justify-between px-7 pt-7 pb-6 border-b border-dashed border-black/[0.1] dark:border-white/[0.1]">
            <div>
              <div className="text-xs uppercase tracking-[0.15em] text-zinc-500 dark:text-zinc-500 font-body mb-1">
                Invoice
              </div>
              <div className="font-display font-bold text-lg text-zinc-900 dark:text-white">
                Taskly Beta Access
              </div>
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-2.5 py-1 mt-1">
              No charge
            </span>
          </div>

          {/* Line items */}
          <div className="px-7 py-6">
            <ul className="space-y-3" role="list">
              {lineItems.map(({ label, price }) => (
                <li
                  key={label}
                  className="flex items-baseline justify-between text-sm font-body"
                >
                  <span className="text-zinc-700 dark:text-zinc-300">
                    {label}
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-500 tabular-nums">
                    {price}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Total */}
          <div className="px-7 py-5 border-t border-black/[0.08] dark:border-white/[0.08] flex items-center justify-between bg-black/[0.015] dark:bg-white/[0.015]">
            <span className="font-display font-semibold text-zinc-900 dark:text-white">
              Total due
            </span>
            <span className="font-display font-extrabold text-2xl text-zinc-900 dark:text-white tabular-nums">
              $0.00
            </span>
          </div>

          {/* CTA */}
          <div className="px-7 py-6">
            <Link
              href="/auth/signup"
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold bg-cyan-400 text-[#07070b] hover:bg-cyan-300 transition-colors duration-200 font-body"
            >
              Start for free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <p className="text-center text-xs text-zinc-500 dark:text-zinc-600 mt-3 font-body">
              No credit card required.
            </p>
          </div>
        </motion.div>

        {/* Footer note */}
        <p className="text-center text-xs text-zinc-600 dark:text-zinc-600 mt-8 font-body">
          Questions?{" "}
          <Link
            href="/contact"
            className="text-zinc-600 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors"
          >
            Get in touch.
          </Link>
        </p>
      </div>
    </section>
  );
}
