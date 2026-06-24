"use client";

import { motion } from "framer-motion";

const companies = [
  { name: "Meridian", style: "font-display font-bold tracking-tight text-lg" },
  { name: "Northvault", style: "font-display font-extrabold tracking-wider text-base uppercase" },
  { name: "Crestline", style: "font-body font-semibold tracking-tight text-lg" },
  { name: "Solstice", style: "font-display font-bold italic text-xl" },
  { name: "Fieldwork", style: "font-body font-semibold tracking-widest text-xs uppercase" },
  { name: "Arcadian", style: "font-display font-bold tracking-tight text-lg" },
];

export default function TrustedBy() {
  return (
    <section className="relative py-16 px-5" aria-label="Trusted by">
      {/* Top separator */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />

      <div className="max-w-5xl mx-auto">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center text-xs font-medium tracking-widest uppercase text-zinc-600 mb-10 font-body"
        >
          Trusted by teams at
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="flex flex-wrap items-center justify-center gap-8 sm:gap-12 md:gap-16"
        >
          {companies.map(({ name, style }) => (
            <div
              key={name}
              className={`${style} text-zinc-700 hover:text-zinc-500 transition-colors duration-300 cursor-default select-none`}
            >
              {name}
            </div>
          ))}
        </motion.div>
      </div>

      {/* Bottom separator */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
    </section>
  );
}
