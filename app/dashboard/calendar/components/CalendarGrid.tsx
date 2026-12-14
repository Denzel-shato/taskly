"use client";

// app/dashboard/calendar/components/CalendarGrid.tsx

import Link from "next/link";
import type { CalendarEvent } from "../lib/get-calendar-events";

interface CalendarGridProps {
  month: Date;
  events: CalendarEvent[];
}

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MAX_VISIBLE_PER_DAY = 3;

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function buildMonthGrid(month: Date): Date[] {
  const firstOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
  const startOffset = firstOfMonth.getDay();
  const gridStart = new Date(firstOfMonth);
  gridStart.setDate(gridStart.getDate() - startOffset);

  const days: Date[] = [];
  for (let i = 0; i < 42; i += 1) {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    days.push(d);
  }
  return days;
}

function eventChipClasses(event: CalendarEvent): string {
  if (event.isOverdue) {
    return "taskly-agency-calendar-event--overdue";
  }
  return event.type === "project_deadline"
    ? "taskly-agency-calendar-event--project"
    : "taskly-agency-calendar-event--invoice";
}

export function CalendarGrid({ month, events }: CalendarGridProps) {
  const days = buildMonthGrid(month);
  const today = new Date();

  return (
    <div className="taskly-agency-calendar-surface overflow-hidden rounded-xl bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.3),0_8px_24px_rgba(0,0,0,0.4)]">
      <div className="grid grid-cols-7 shadow-[inset_0_-1px_0_rgba(0,0,0,0.06)] dark:shadow-[inset_0_-1px_0_rgba(255,255,255,0.08)]">
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            className="px-3 py-2 text-center text-xs font-medium text-muted-foreground"
          >
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {days.map((day, i) => {
          const inMonth = day.getMonth() === month.getMonth();
          const isToday = isSameDay(day, today);
          const dayEvents = events
            .filter((e) => isSameDay(e.date, day))
            .sort((a, b) => (a.isOverdue ? -1 : 1));
          const visible = dayEvents.slice(0, MAX_VISIBLE_PER_DAY);
          const overflow = dayEvents.length - visible.length;

          return (
            <div
              key={i}
              className={`taskly-agency-calendar-day min-h-24 space-y-1 p-1.5 shadow-[inset_-1px_-1px_0_rgba(0,0,0,0.05)] dark:shadow-[inset_-1px_-1px_0_rgba(255,255,255,0.06)] ${
                inMonth ? "" : "opacity-40"
              }`}
            >
              <span
                className={
                  isToday
                    ? "taskly-agency-calendar-today inline-flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 text-xs font-semibold text-white"
                    : "inline-flex h-5 w-5 items-center justify-center text-xs text-muted-foreground"
                }
              >
                {day.getDate()}
              </span>

              <div className="space-y-1">
                {visible.map((event) => (
                  <Link
                    key={event.uid}
                    href={event.href}
                    className={`taskly-agency-calendar-event block truncate rounded-md px-1.5 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-80 ${eventChipClasses(
                      event
                    )}`}
                    title={`${event.title} — ${event.clientName}`}
                  >
                    {event.title}
                  </Link>
                ))}
                {overflow > 0 && (
                  <span className="block px-1.5 text-[11px] text-muted-foreground">
                    +{overflow} more
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
