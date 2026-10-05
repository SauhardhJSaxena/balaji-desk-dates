import { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, CircleCheck, CircleDashed, CircleX, ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { clientConfig } from "@/data/client";
import { contentEntries, type ContentEntry } from "@/data/content";
import { cn } from "@/lib/utils";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type EffectiveStatus = "published" | "missed" | "scheduled";

function isoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getKolkataToday() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${value["year"]}-${value["month"]}-${value["day"]}`;
}

function getStatus(entry: ContentEntry, now = new Date()): EffectiveStatus {
  if (entry.publicationStatus === "published") return "published";
  const time = entry.scheduledTime ? `${entry.scheduledTime}:00` : "23:59:59";
  const deadline = new Date(`${entry.scheduledDate}T${time}+05:30`);
  return now > deadline ? "missed" : "scheduled";
}

function getDateStatus(entries: ContentEntry[]): EffectiveStatus | undefined {
  if (!entries.length) return undefined;
  const statuses = entries.map((entry) => getStatus(entry));
  if (statuses.includes("missed")) return "missed";
  if (statuses.every((status) => status === "published")) return "published";
  return "scheduled";
}

function formatScheduled(entry: ContentEntry) {
  const date = new Date(`${entry.scheduledDate}T12:00:00+05:30`);
  const formatted = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(date);
  return entry.scheduledTime ? `${formatted}, ${entry.scheduledTime} IST` : `${formatted}, end of day`;
}

function formatPublished(value: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata", timeZoneName: "short" }).format(new Date(value));
}

function EntryDetails({ entries }: { entries: ContentEntry[] }) {
  return (
    <div className="max-h-[min(70vh,34rem)] overflow-y-auto pr-1">
      <div className="mb-4 flex items-center justify-between gap-4 border-b border-border pb-3">
        <div>
          <p className="font-mono text-[9px] uppercase text-muted-foreground">Manifest entries</p>
          <p className="mt-1 text-sm font-semibold">{entries.length} scheduled {entries.length === 1 ? "item" : "items"}</p>
        </div>
        <img src={clientConfig.companyLogo} alt="" className="h-7 w-14 object-contain" />
      </div>
      <div className="space-y-5">
        {entries.map((entry, index) => {
          const status = getStatus(entry);
          return (
            <article key={entry.id} className={cn(index > 0 && "border-t border-border pt-5")}>
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[9px] uppercase text-muted-foreground">{entry.id}</p>
                  <h3 className="mt-1 text-sm font-semibold leading-snug">{entry.title}</h3>
                </div>
                <span className={cn("shrink-0 rounded-sm border px-1.5 py-0.5 font-mono text-[9px] uppercase", status === "published" && "border-published/30 bg-published-soft text-published", status === "missed" && "border-missed/30 bg-missed-soft text-missed", status === "scheduled" && "border-scheduled/30 bg-scheduled-soft text-scheduled")}>{status}</span>
              </div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-[11px]">
                <div><dt className="font-mono text-[9px] uppercase text-muted-foreground">Format</dt><dd className="mt-0.5 font-medium">{entry.format}</dd></div>
                <div><dt className="font-mono text-[9px] uppercase text-muted-foreground">Platform</dt><dd className="mt-0.5 font-medium">{entry.platform}</dd></div>
                <div className="col-span-2"><dt className="font-mono text-[9px] uppercase text-muted-foreground">Scheduled</dt><dd className="mt-0.5 font-medium">{formatScheduled(entry)}</dd></div>
                {entry.actualPublicationDate && <div className="col-span-2"><dt className="font-mono text-[9px] uppercase text-muted-foreground">Published</dt><dd className="mt-0.5 font-medium text-published">{formatPublished(entry.actualPublicationDate)}</dd></div>}
              </dl>
              <div className="mt-3 border-t border-border pt-3">
                <p className="font-mono text-[9px] uppercase text-muted-foreground">Brief / notes</p>
                <p className="mt-1 text-[11px] leading-relaxed text-foreground/70">{entry.brief}</p>
              </div>
              {entry.publishedPostUrl && <a href={entry.publishedPostUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-primary underline-offset-4 hover:underline">View published post <ExternalLink className="size-3" /></a>}
            </article>
          );
        })}
      </div>
    </div>
  );
}

function ContentMarker({ entry, dateEntries }: { entry: ContentEntry; dateEntries: ContentEntry[] }) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const status = getStatus(entry);
  const openNow = () => { if (closeTimer.current) clearTimeout(closeTimer.current); setOpen(true); };
  const closeSoon = () => { closeTimer.current = setTimeout(() => setOpen(false), 140); };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          onMouseEnter={openNow}
          onMouseLeave={closeSoon}
          onFocus={openNow}
          className={cn("h-7 w-full justify-start gap-1.5 rounded-sm border px-1.5 py-1 shadow-none", status === "published" && "border-published/25 bg-published-soft text-published hover:bg-published-soft", status === "missed" && "border-missed/25 bg-missed-soft text-missed hover:bg-missed-soft", status === "scheduled" && "border-scheduled/25 bg-scheduled-soft text-scheduled hover:bg-scheduled-soft")}
          aria-label={`${entry.format}: ${entry.title}. ${status}. View details`}
        >
          <img src={clientConfig.companyLogo} alt="" className="h-4 w-5 shrink-0 object-contain" />
          <span className="truncate font-mono text-[9px] uppercase">{entry.format === "Static Post" ? "Static" : "Reel"}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent onMouseEnter={openNow} onMouseLeave={closeSoon} side="right" align="start" collisionPadding={16} className="w-[min(21rem,calc(100vw-2rem))] rounded-sm p-4 shadow-xl">
        <EntryDetails entries={dateEntries} />
      </PopoverContent>
    </Popover>
  );
}

export function ContentCalendar() {
  const todayIso = getKolkataToday();
  const kolkataToday = new Date(`${todayIso}T12:00:00+05:30`);
  const todayYear = kolkataToday.getFullYear();
  const todayMonth = kolkataToday.getMonth();
  const [viewDate, setViewDate] = useState(() => new Date(todayYear, todayMonth, 1));
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const years = Array.from({ length: 7 }, (_, index) => todayYear - 3 + index);

  const entriesByDate = useMemo(() => {
    const map = new Map<string, ContentEntry[]>();
    for (const entry of contentEntries) {
      const existing = map.get(entry.scheduledDate) ?? [];
      map.set(entry.scheduledDate, [...existing, entry]);
    }
    return map;
  }, []);

  const cells = useMemo(() => {
    const first = new Date(year, month, 1);
    const mondayOffset = (first.getDay() + 6) % 7;
    return Array.from({ length: 42 }, (_, index) => new Date(year, month, index - mondayOffset + 1));
  }, [year, month]);

  const moveMonth = (amount: number) => setViewDate(new Date(year, month + amount, 1));
  const goToday = () => setViewDate(new Date(todayYear, todayMonth, 1));

  return (
    <section aria-labelledby="calendar-title" className="mx-auto max-w-[1400px] animate-enter">
      <div className="mb-5 grid gap-5 lg:grid-cols-[1fr_auto_1fr] lg:items-end">
        <div className="flex items-center gap-2 lg:justify-self-start">
          <Button variant="outline" onClick={goToday} className="rounded-sm shadow-none">Today</Button>
          <div className="flex overflow-hidden rounded-sm border border-border bg-background">
            <Button variant="ghost" size="icon" onClick={() => moveMonth(-1)} className="rounded-none border-r border-border" aria-label="Previous month"><ChevronLeft /></Button>
            <Button variant="ghost" size="icon" onClick={() => moveMonth(1)} className="rounded-none" aria-label="Next month"><ChevronRight /></Button>
          </div>
        </div>

        <div className="text-center lg:row-start-1">
          <p className="mb-1 font-mono text-[9px] uppercase text-muted-foreground">Monthly schedule</p>
          <h2 id="calendar-title" className="text-2xl font-semibold">{MONTHS[month]} {year}</h2>
        </div>

        <div className="flex items-center gap-2 lg:justify-self-end">
          <Select value={String(month)} onValueChange={(value) => setViewDate(new Date(year, Number(value), 1))}>
            <SelectTrigger className="w-[8.5rem] rounded-sm shadow-none" aria-label="Select month"><SelectValue /></SelectTrigger>
            <SelectContent>{MONTHS.map((name, index) => <SelectItem key={name} value={String(index)}>{name}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={String(year)} onValueChange={(value) => setViewDate(new Date(Number(value), month, 1))}>
            <SelectTrigger className="w-[6.5rem] rounded-sm shadow-none" aria-label="Select year"><SelectValue /></SelectTrigger>
            <SelectContent>{years.map((option) => <SelectItem key={option} value={String(option)}>{option}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[9px] uppercase text-muted-foreground lg:justify-end">
        <span className="flex items-center gap-1.5"><CircleCheck className="size-3 text-published" /> Published</span>
        <span className="flex items-center gap-1.5"><CircleX className="size-3 text-missed" /> Missed</span>
        <span className="flex items-center gap-1.5"><CircleDashed className="size-3 text-scheduled" /> Scheduled</span>
      </div>

      <div className="overflow-x-auto border-l border-t border-border bg-card shadow-calendar">
        <div className="grid min-w-[760px] grid-cols-7">
          {WEEKDAYS.map((day) => <div key={day} className="border-b border-r border-border bg-muted/60 px-3 py-2.5 font-mono text-[9px] uppercase text-muted-foreground">{day}</div>)}
          {cells.map((date) => {
            const dateIso = isoDate(date);
            const entries = entriesByDate.get(dateIso) ?? [];
            const dateStatus = getDateStatus(entries);
            const isCurrentMonth = date.getMonth() === month;
            const isToday = dateIso === todayIso;
            return (
              <div key={dateIso} className={cn("relative min-h-28 border-b border-r border-border p-2.5 sm:min-h-32", !isCurrentMonth && "bg-muted/25 text-muted-foreground/40", isCurrentMonth && "bg-card", dateStatus === "published" && "shadow-[inset_0_0_0_1.5px_var(--published)]", dateStatus === "missed" && "shadow-[inset_0_0_0_1.5px_var(--missed)]", dateStatus === "scheduled" && "shadow-[inset_0_0_0_1.5px_var(--scheduled)]")}>
                <div className="mb-2 flex items-center justify-between">
                  <span className={cn("text-xs font-medium", isToday && "grid size-6 place-items-center rounded-full bg-primary text-primary-foreground")}>{String(date.getDate()).padStart(2, "0")}</span>
                  {isToday && <span className="font-mono text-[8px] uppercase text-muted-foreground">Today</span>}
                </div>
                {isCurrentMonth && entries.length > 0 && <div className="space-y-1">{entries.slice(0, 2).map((entry) => <ContentMarker key={entry.id} entry={entry} dateEntries={entries} />)}{entries.length > 2 && <p className="pl-1 font-mono text-[9px] text-muted-foreground">+{entries.length - 2} more</p>}</div>}
              </div>
            );
          })}
        </div>
      </div>
      <p className="mt-3 text-center font-mono text-[9px] uppercase text-muted-foreground sm:text-left">Asia/Kolkata · Sample content for Phase 1</p>
    </section>
  );
}