"use client";

import { useMemo } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from "date-fns";
import { useAppStore } from "@/store/app-store";
import { cn } from "@/lib/utils";

export function CalendarView() {
  const { notes, openTab } = useAppStore();
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const notesByDay = useMemo(() => {
    const map = new Map<string, typeof notes>();
    for (const note of notes) {
      const key = format(note.createdAt, "yyyy-MM-dd");
      const existing = map.get(key) ?? [];
      existing.push(note);
      map.set(key, existing);
    }
    return map;
  }, [notes]);

  const startDay = monthStart.getDay();

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <h2 className="text-2xl font-semibold mb-6">{format(now, "MMMM yyyy")}</h2>
      <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden border">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="bg-muted/50 p-2 text-center text-xs font-medium text-muted-foreground">
            {d}
          </div>
        ))}
        {Array.from({ length: startDay }).map((_, i) => (
          <div key={`empty-${i}`} className="bg-background p-2 min-h-[80px]" />
        ))}
        {days.map((day) => {
          const key = format(day, "yyyy-MM-dd");
          const dayNotes = notesByDay.get(key) ?? [];
          return (
            <div
              key={key}
              className={cn(
                "bg-background p-2 min-h-[80px]",
                isSameDay(day, now) && "ring-2 ring-inset ring-primary"
              )}
            >
              <span className={cn(
                "text-xs font-medium",
                isSameDay(day, now) ? "text-primary" : "text-muted-foreground"
              )}>
                {format(day, "d")}
              </span>
              <div className="mt-1 space-y-0.5">
                {dayNotes.slice(0, 3).map((note) => (
                  <button
                    key={note.id}
                    className="block w-full text-left text-[10px] truncate px-1 py-0.5 rounded hover:bg-accent"
                    onClick={() => openTab(note.id)}
                  >
                    {note.title}
                  </button>
                ))}
                {dayNotes.length > 3 && (
                  <span className="text-[10px] text-muted-foreground px-1">
                    +{dayNotes.length - 3} more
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
