"use client";

import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

const weekdays = ["S", "M", "T", "W", "T", "F", "S"];

export default function CalendarCard() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const todayDate = today.getDate();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthLabel = today.toLocaleString("default", { month: "long" });

  const cells: (number | null)[] = [
    ...Array.from({ length: firstDayOfMonth }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-xl shadow-black/20 backdrop-blur-xl"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-[14.5px] font-semibold text-white">
          {monthLabel} {year}
        </h3>
        <div className="flex items-center gap-1">
          <button className="flex h-6 w-6 items-center justify-center rounded-md text-gray-500 hover:bg-white/5 hover:text-white">
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button className="flex h-6 w-6 items-center justify-center rounded-md text-gray-500 hover:bg-white/5 hover:text-white">
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-y-2 text-center">
        {weekdays.map((day, i) => (
          <span key={i} className="text-[11px] font-medium text-gray-500">
            {day}
          </span>
        ))}

        {cells.map((day, i) =>
          day === null ? (
            <span key={i} />
          ) : (
            <div key={i} className="flex items-center justify-center">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-[12px] transition-colors ${
                  day === todayDate
                    ? "bg-gradient-to-br from-blue-500 to-cyan-400 font-semibold text-white shadow-md shadow-blue-500/30"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                {day}
              </span>
            </div>
          )
        )}
      </div>
    </motion.div>
  );
}
