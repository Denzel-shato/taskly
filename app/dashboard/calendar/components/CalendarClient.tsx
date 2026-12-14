"use client";

// app/dashboard/calendar/components/CalendarClient.tsx

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { Button } from "../../clients/[clientsUid]/components/ui/Button";
import { Skeleton } from "../../clients/[clientsUid]/components/ui/Skeleton";
import { CalendarGrid } from "./CalendarGrid";
import { getCalendarEvents } from "../lib/get-calendar-events";
import type { CalendarEvent } from "../lib/get-calendar-events";

const MONTH_LABEL = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
});

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function CalendarClient() {
  const profile = useAuthstore((state) => state.profile);

  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile?.uid) return;
    let cancelled = false;
    setLoading(true);

    getCalendarEvents(profile.uid)
      .then((result) => {
        if (cancelled) return;
        setEvents(result);
        setLoading(false);
      })
      .catch((err) => {
        console.error("[CalendarClient] getCalendarEvents failed:", err);
        if (cancelled) return;
        setError("Couldn't load calendar events. Please try again.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [profile?.uid]);

  const monthEvents = useMemo(
    () =>
      events.filter(
        (e) =>
          e.date.getFullYear() === month.getFullYear() &&
          e.date.getMonth() === month.getMonth()
      ),
    [events, month]
  );

  function goToPrevMonth() {
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1));
  }
  function goToNextMonth() {
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1));
  }
  function goToToday() {
    setMonth(startOfMonth(new Date()));
  }

  return (
    <div className="taskly-agency-route taskly-agency-calendar mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="taskly-agency-list-header">
        <div>
          <p className="taskly-eyebrow">Planning</p>
          <h1>Calendar</h1>
          <p>Upcoming project deadlines and invoice due dates in one view.</p>
        </div>

        <div className="taskly-agency-calendar-controls flex items-center gap-2">
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              onClick={goToPrevMonth}
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <span className="min-w-36 text-center text-sm font-medium text-foreground">
              {MONTH_LABEL.format(month)}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={goToNextMonth}
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          <Button variant="outline" size="sm" onClick={goToToday}>
            Today
          </Button>
        </div>
      </header>

      <div className="taskly-agency-calendar-legend flex items-center gap-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-primary" />
          Project deadline
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-warning" />
          Invoice due
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-danger" />
          Overdue
        </span>
      </div>

      {error ? (
        <p className="text-sm text-danger">{error}</p>
      ) : loading ? (
        <Skeleton className="h-[600px] w-full rounded-xl" />
      ) : (
        <div className="taskly-agency-calendar-grid"><div className="taskly-agency-calendar-grid"><CalendarGrid month={month} events={monthEvents} /></div></div>
      )}
    </div>
  );
}
