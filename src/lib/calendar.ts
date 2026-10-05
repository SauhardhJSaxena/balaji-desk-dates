import { useMemo, useState } from "react";
import type { ContentEntry } from "@/data/content";

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function isoDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function getKolkataToday() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const v = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${v["year"]}-${v["month"]}-${v["day"]}`;
}

export function formatDateLabel(iso: string) {
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(`${iso}T12:00:00+05:30`));
}

export function formatScheduled(entry: ContentEntry) {
  const formatted = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(`${entry.scheduledDate}T12:00:00+05:30`));
  return entry.scheduledTime ? `${formatted}, ${entry.scheduledTime} IST` : `${formatted}, end of day`;
}

export function formatPublished(value: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata", timeZoneName: "short" }).format(new Date(value));
}

export function useMonthCalendar() {
  const todayIso = getKolkataToday();
  const [ty, tm] = todayIso.split("-").map(Number) as [number, number];
  const [viewDate, setViewDate] = useState(() => new Date(ty, tm - 1, 1));
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const cells = useMemo(() => {
    const first = new Date(year, month, 1);
    const offset = (first.getDay() + 6) % 7;
    const days = new Date(year, month + 1, 0).getDate();
    const count = Math.ceil((offset + days) / 7) * 7;
    return Array.from({ length: count }, (_, i) => new Date(year, month, i - offset + 1));
  }, [year, month]);
  return {
    todayIso,
    year,
    month,
    cells,
    years: Array.from({ length: 7 }, (_, i) => ty - 3 + i),
    setMonth: (m: number) => setViewDate(new Date(year, m, 1)),
    setYear: (y: number) => setViewDate(new Date(y, month, 1)),
    move: (n: number) => setViewDate(new Date(year, month + n, 1)),
    goToday: () => setViewDate(new Date(ty, tm - 1, 1)),
  };
}

export function groupByDate(entries: ContentEntry[]) {
  const map = new Map<string, ContentEntry[]>();
  for (const e of entries) map.set(e.scheduledDate, [...(map.get(e.scheduledDate) ?? []), e]);
  return map;
}
