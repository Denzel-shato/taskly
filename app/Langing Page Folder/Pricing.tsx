"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, ArrowRight, Sparkles, Zap, Building2 } from "lucide-react";
import Link from "next/link";

const plans = [
  {
    icon: Zap,
    name: "Starter",
    price: { monthly: 29, annual: 22 },
    description: "For freelancers and solo consultants getting started with client portals.",
    accent: "text-zinc-300",
    iconBg: "from-zinc-600 to-zinc-500",
    cta: "Start free trial",
    ctaStyle: "border border-white/[0.1] bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08] hover:text-white",
    features: [
      "Up to 5 clients",
      "Client portals",
      "Task management",
      "Basic invoicing",
      "File sharing (5 GB)",
      "Email support",
    ],
    featured: false,
  },
  {
    icon: Sparkles,
    name: "Pro",
    price: { monthly: 79, annual: 59 },
    description: "For growing agencies managing multiple clients and team members.",
    accent: "text-cyan-400",
    iconBg: "from-cyan-400 to-indigo-500",
    cta: "Start free trial",
    ctaStyle: "bg-cyan-400 text-[#07070b] hover:bg-cyan-300 glow-button",
    features: [
      "Unlimited clients",
      "White-label portals",
      "Team collaboration (10 seats)",
      "Smart invoicing + Stripe",
      "File sharing (100 GB)",
      "Analytics dashboard",
      "Automation engine",
      "Priority support",
    ],
    featured: true,
  },
  {
    icon: Building2,
    name: "Enterprise",
    price: { monthly: 199, annual: 149 },
    description: "For established agencies needing security, scale, and custom workflows.",
    accent: "text-violet-400",
    iconBg: "from-violet-500 to-purple-600",
    cta: "Talk to sales",
    ctaStyle: "border border-violet-400/30 bg-violet-400/[0.06] text-violet-400 hover:bg-violet-400/[0.12]",
    features: [
      "Everything in Pro",
      "Unlimited team seats",
      "Custom domain + branding",
      "SSO / SAML",
      "SOC 2 compliance",
      "Dedicated account manager",
      "Custom integrations",
      "SLA guarantee",
    ],
    featured: false,
  },
];

export default function Pricing() {
  const [annual, setAnnual] = useState(true);

  return (
    <section id="pricing" className="relative py-28 px-5 overflow-hidden" aria-label="Pricing">
      {/* Glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(34,211,238,0.05) 0%, transparent 70%)",
        }}
      />

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-10"
        >
          <span className="badge mb-5 inline-flex">Simple pricing</span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl gradient-text leading-tight mb-5">
            Transparent. Predictable.
            <br className="hidden sm:block" /> Worth every dollar.
          </h2>
          <p className="text-base text-zinc-500 max-w-lg mx-auto font-body mb-8">
            No hidden fees. No per-client charges. Cancel anytime.
          </p>

          {/* Billing toggle */}
          <div className="inline-flex items-center gap-3 bg-white/[0.04] border border-white/[0.07] rounded-xl p-1">
            <button
              onClick={() => setAnnual(false)}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 font-body ${
                !annual
                  ? "bg-white/[0.08] text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-400"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setAnnual(true)}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 font-body ${
                annual
                  ? "bg-white/[0.08] text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-400"
              }`}
            >
              Annual
              <span className="bg-emerald-400/15 text-emerald-400 text-[9px] px-1.5 py-0.5 rounded-md border border-emerald-400/20 font-medium">
                Save 25%
              </span>
            </button>
          </div>
        </motion.div>

        {/* Plans grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {plans.map(({ icon: Icon, name, price, description, accent, iconBg, cta, ctaStyle, features, featured }, i) => (
           <motion.div
           key={name}
           initial={{ opacity: 0, y: 24 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true }}
           transition={{ duration: 0.6, delay: i * 0.08 }}
           whileHover={{
             y: -6,
             transition: { duration: 0.2 },
           }}
           className={`group relative flex flex-col rounded-3xl p-[1px] overflow-hidden ${
             featured
               ? "shadow-2xl shadow-cyan-500/10"
               : "shadow-xl shadow-black/20"
           }`}
           style={{
             background: featured
               ? "linear-gradient(135deg, rgba(34,211,238,0.45) 0%, rgba(99,102,241,0.35) 45%, rgba(168,85,247,0.35) 100%)"
               : name === "Starter"
               ? "linear-gradient(135deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.04) 100%)"
               : "linear-gradient(135deg, rgba(139,92,246,0.18) 0%, rgba(255,255,255,0.05) 100%)",
           }}
         >
           {/* Glow effect */}
           <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
             <div
               className={`absolute inset-0 ${
                 featured
                   ? "bg-gradient-to-br from-cyan-400/[0.12] via-indigo-500/[0.08] to-fuchsia-500/[0.12]"
                   : "bg-white/[0.03]"
               }`}
             />
           </div>
         
           <div
             className={`relative flex flex-col h-full rounded-[23px] p-7 backdrop-blur-xl border ${
               featured
                 ? "bg-[#0d1117]/96 border-cyan-400/20"
                 : "bg-[#0b0b11]/96 border-white/[0.06]"
             }`}
           >
             {/* Most popular badge */}
             {featured && (
               <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                 <span className="px-3 py-1 rounded-full text-[10px] font-bold tracking-wide bg-gradient-to-r from-cyan-400 to-indigo-500 text-[#07070b] shadow-lg shadow-cyan-500/20">
                   Most popular
                 </span>
               </div>
             )}
         
             {/* Icon */}
             <div
               className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${iconBg} p-[1px] mb-6`}
             >
               <div
                 className={`w-full h-full rounded-[15px] ${
                   featured ? "bg-[#0d1117]" : "bg-[#0c0c12]"
                 } flex items-center justify-center`}
               >
                 <Icon className={`w-5 h-5 ${accent}`} />
               </div>
             </div>
         
             {/* Plan name */}
             <div className="mb-6">
               <h3
                 className={`font-display font-bold text-lg mb-2 tracking-tight ${accent}`}
               >
                 {name}
               </h3>
         
               <p className="text-sm text-zinc-500 leading-relaxed font-body">
                 {description}
               </p>
             </div>
         
             {/* Price */}
             <div className="mb-7">
               <div className="flex items-end gap-1.5">
                 <span className="font-display font-extrabold text-4xl tracking-tight text-white">
                   ${annual ? price.annual : price.monthly}
                 </span>
         
                 <span className="text-sm text-zinc-500 font-body mb-1">
                   /month
                 </span>
               </div>
         
               {annual && (
                 <p className="text-[11px] text-zinc-600 mt-1 font-body">
                   Billed annually (${price.annual * 12}/yr)
                 </p>
               )}
             </div>
         
             {/* CTA */}
             <Link
               href={cta === "Talk to sales" ? "/contact" : "/signup"}
               className={`group/button flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-sm font-semibold mb-8 transition-all duration-300 font-body ${ctaStyle}`}
             >
               {cta}
         
               <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/button:translate-x-1" />
             </Link>
         
             {/* Divider */}
             <div
               className={`h-px mb-7 ${
                 featured
                   ? "bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent"
                   : "bg-white/[0.06]"
               }`}
             />
         
             {/* Features */}
             <ul className="space-y-3 flex-1" role="list">
               {features.map((feature) => (
                 <li key={feature} className="flex items-start gap-3">
                   <CheckCircle2
                     className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                       featured
                         ? "text-cyan-400"
                         : name === "Enterprise"
                         ? "text-violet-400"
                         : "text-zinc-500"
                     }`}
                   />
         
                   <span className="text-sm text-zinc-300 font-body leading-relaxed">
                     {feature}
                   </span>
                 </li>
               ))}
             </ul>  
           </div>
         </motion.div>
          ))}
        </div>

        {/* Footer note */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center text-xs text-zinc-700 mt-10 font-body"
        >
          All plans include a 14-day free trial. No credit card required.
          Questions?{" "}
          <Link href="/contact" className="text-zinc-500 hover:text-zinc-300 transition-colors">
            Talk to our team.
          </Link>
        </motion.p>
      </div>
    </section>
  );
}
