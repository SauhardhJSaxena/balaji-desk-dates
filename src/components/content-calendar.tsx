import { useMemo, useRef, useState } from "react";
import { CircleCheck, CircleDashed, CircleX, ExternalLink, Image as ImageIcon, Loader2, Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { MonthNav } from "@/components/month-nav";
import { clientConfig } from "@/data/client";
import { getDateStatus, getStatus, type ContentEntry } from "@/data/content";
import { useEntries } from "@/hooks/use-entries";
import { WEEKDAYS, formatDateLabel, formatPublished, formatScheduled, groupByDate, isoDate, useMonthCalendar } from "@/lib/calendar";
import { cn } from "@/lib/utils";

export function StatusBadge({ entry }: { entry: ContentEntry }) {
  const status = getStatus(entry);
  return <span className={cn("shrink-0 rounded-sm border px-1.5 py-0.5 font-mono text-[9px] uppercase", status === "published" && "border-published/30 bg-published-soft text-published", status === "missed" && "border-missed/30 bg-missed-soft text-missed", status === "scheduled" && "border-scheduled/30 bg-scheduled-soft text-scheduled")}>{status}</span>;
}

function EntrySummary({ entry, onView }: { entry: ContentEntry; onView?: (e: ContentEntry) => void }) {
  return (
    <article>
      <div className="mb-2 flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[9px] uppercase text-muted-foreground">{entry.format}</p>
          <h3 className="mt-0.5 text-sm font-semibold leading-snug">{entry.title}</h3>
        </div>
        <StatusBadge entry={entry} />
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-[11px]">
        <div><dt className="font-mono text-[9px] uppercase text-muted-foreground">Platform</dt><dd className="mt-0.5 font-medium">{entry.platform}</dd></div>
        <div><dt className="font-mono text-[9px] uppercase text-muted-foreground">Scheduled</dt><dd className="mt-0.5 font-medium">{formatScheduled(entry)}</dd></div>
        {entry.actualPublicationDate && <div className="col-span-2"><dt className="font-mono text-[9px] uppercase text-muted-foreground">Published</dt><dd className="mt-0.5 font-medium text-published">{formatPublished(entry.actualPublicationDate)}</dd></div>}
      </dl>
      {entry.brief && <div className="mt-2"><p className="font-mono text-[9px] uppercase text-muted-foreground">Notes</p><p className="mt-0.5 text-[11px] leading-relaxed text-foreground/75">{entry.brief}</p></div>}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {onView && (entry.creativeAssetUrl ? (
          <Button size="sm" className="h-7 rounded-sm text-[11px]" onClick={() => onView(entry)}>
            {entry.assetType === "video" ? <Play /> : <ImageIcon />}{entry.assetType === "video" ? "View Reel" : "View Static"}
          </Button>
        ) : <span className="font-mono text-[9px] uppercase text-muted-foreground">Creative not uploaded yet</span>)}
        {entry.publishedPostUrl && <a href={entry.publishedPostUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] font-medium text-primary underline-offset-4 hover:underline">Instagram post <ExternalLink className="size-3" /></a>}
      </div>
    </article>
  );
}

function ContentMarker({ entry, dateEntries, onOpenDay }: { entry: ContentEntry; dateEntries: ContentEntry[]; onOpenDay: () => void }) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const status = getStatus(entry);
  const openNow = () => { if (timer.current) clearTimeout(timer.current); setOpen(true); };
  const closeSoon = () => { timer.current = setTimeout(() => setOpen(false), 140); };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          onMouseEnter={openNow}
          onMouseLeave={closeSoon}
          onFocus={openNow}
          onBlur={closeSoon}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(false); onOpenDay(); }}
          className={cn("h-6 w-full justify-start gap-1 rounded-sm border px-1 py-0.5 shadow-none", status === "published" && "border-published/25 bg-published-soft text-published hover:bg-published-soft", status === "missed" && "border-missed/25 bg-missed-soft text-missed hover:bg-missed-soft", status === "scheduled" && "border-scheduled/25 bg-scheduled-soft text-scheduled hover:bg-scheduled-soft")}
          aria-label={`${entry.format}: ${entry.title}. ${status}. Open details`}
        >
          <img src={clientConfig.companyLogo} alt="" className="h-3.5 w-5 shrink-0 object-contain" />
          <span className="truncate font-mono text-[9px] uppercase">{entry.format === "Static Post" ? "Static" : "Reel"}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent onMouseEnter={openNow} onMouseLeave={closeSoon} onOpenAutoFocus={(e) => e.preventDefault()} side="right" align="start" collisionPadding={16} className="w-[min(20rem,calc(100vw-2rem))] rounded-sm p-4 shadow-xl">
        <div className="max-h-[min(60vh,28rem)] space-y-4 overflow-y-auto">
          {dateEntries.map((e, i) => <div key={e.id} className={cn(i > 0 && "border-t border-border pt-4")}><EntrySummary entry={e} /></div>)}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function CreativeViewer({ entry, onClose }: { entry: ContentEntry | null; onClose: () => void }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <Dialog open={!!entry} onOpenChange={(o) => { if (!o) { onClose(); setLoaded(false); } }}>
      <DialogContent className="w-auto max-w-[95vw] gap-3 rounded-sm border-none bg-card p-3 sm:max-w-[95vw]">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-sm">{entry?.title}</DialogTitle>
          <DialogDescription className="font-mono text-[9px] uppercase">{entry?.format}{entry ? ` · ${formatScheduled(entry)}` : ""}</DialogDescription>
        </DialogHeader>
        {entry?.creativeAssetUrl && (
          <div className="relative grid min-h-40 min-w-40 place-items-center">
            {!loaded && <Loader2 className="absolute size-5 animate-spin text-muted-foreground" />}
            {entry.assetType === "video" ? (
              <video src={entry.creativeAssetUrl} controls playsInline autoPlay onLoadedData={() => setLoaded(true)} className="max-h-[80vh] max-w-[90vw] rounded-sm bg-foreground object-contain" />
            ) : (
              <img src={entry.creativeAssetUrl} alt={entry.title} onLoad={() => setLoaded(true)} className="max-h-[80vh] max-w-[90vw] rounded-sm object-contain" />
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function ContentCalendar() {
  const cal = useMonthCalendar();
  const { data: entries = [], isLoading } = useEntries();
  const byDate = useMemo(() => groupByDate(entries), [entries]);
  const [openDay, setOpenDay] = useState<string | null>(null);
  const [viewing, setViewing] = useState<ContentEntry | null>(null);
  const dayEntries = openDay ? byDate.get(openDay) ?? [] : [];

  return (
    <section aria-labelledby="calendar-title" className="mx-auto max-w-[1400px] animate-enter">
      <MonthNav cal={cal} eyebrow="Monthly schedule" />

      <div className="mb-2.5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 font-mono text-[9px] uppercase text-muted-foreground lg:justify-end">
        {isLoading && <span className="flex items-center gap-1.5"><Loader2 className="size-3 animate-spin" /> Loading</span>}
        <span className="flex items-center gap-1.5"><CircleCheck className="size-3 text-published" /> Published</span>
        <span className="flex items-center gap-1.5"><CircleX className="size-3 text-missed" /> Missed</span>
        <span className="flex items-center gap-1.5"><CircleDashed className="size-3 text-scheduled" /> Scheduled</span>
      </div>

      <div className="overflow-x-auto border-l border-t border-border bg-card shadow-calendar">
        <div className="grid min-w-[700px] grid-cols-7">
          {WEEKDAYS.map((d) => <div key={d} className="border-b border-r border-border bg-muted/60 px-2.5 py-1.5 font-mono text-[9px] uppercase text-muted-foreground">{d}</div>)}
          {cal.cells.map((date) => {
            const iso = isoDate(date);
            const list = byDate.get(iso) ?? [];
            const inMonth = date.getMonth() === cal.month;
            const status = inMonth ? getDateStatus(list) : undefined;
            const isToday = iso === cal.todayIso;
            const clickable = inMonth && list.length > 0;
            return (
              <div
                key={iso}
                role={clickable ? "button" : undefined}
                tabIndex={clickable ? 0 : undefined}
                onClick={clickable ? () => setOpenDay(iso) : undefined}
                onKeyDown={clickable ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpenDay(iso); } } : undefined}
                aria-label={clickable ? `${formatDateLabel(iso)}: ${list.length} content ${list.length === 1 ? "entry" : "entries"}` : undefined}
                className={cn("relative min-h-[4.75rem] border-b border-r border-border p-1.5 sm:min-h-[5.25rem]", !inMonth && "bg-muted/25 text-muted-foreground/40", inMonth && "bg-card", clickable && "cursor-pointer hover:bg-muted/30 focus-visible:outline-2 focus-visible:outline-ring", status === "published" && "shadow-[inset_0_0_0_1.5px_var(--published)]", status === "missed" && "shadow-[inset_0_0_0_1.5px_var(--missed)]", status === "scheduled" && "shadow-[inset_0_0_0_1.5px_var(--scheduled)]")}
              >
                <div className="mb-1 flex items-center justify-between">
                  <span className={cn("text-xs font-medium", isToday && "grid size-5 place-items-center rounded-full bg-primary text-[11px] text-primary-foreground")}>{String(date.getDate()).padStart(2, "0")}</span>
                  {isToday && <span className="font-mono text-[8px] uppercase text-muted-foreground">Today</span>}
                </div>
                {clickable && <div className="space-y-1">{list.slice(0, 2).map((e) => <ContentMarker key={e.id} entry={e} dateEntries={list} onOpenDay={() => setOpenDay(iso)} />)}{list.length > 2 && <p className="pl-1 font-mono text-[9px] text-muted-foreground">+{list.length - 2} more</p>}</div>}
              </div>
            );
          })}
        </div>
      </div>
      <p className="mt-2 text-center font-mono text-[9px] uppercase text-muted-foreground sm:text-left">Asia/Kolkata · Hover for a summary, click a date for creatives</p>

      <Dialog open={!!openDay} onOpenChange={(o) => !o && setOpenDay(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto rounded-sm sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">{openDay && formatDateLabel(openDay)}</DialogTitle>
            <DialogDescription className="font-mono text-[9px] uppercase">{dayEntries.length} content {dayEntries.length === 1 ? "entry" : "entries"}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {dayEntries.map((e, i) => <div key={e.id} className={cn(i > 0 && "border-t border-border pt-4")}><EntrySummary entry={e} onView={setViewing} /></div>)}
          </div>
        </DialogContent>
      </Dialog>
      <CreativeViewer entry={viewing} onClose={() => setViewing(null)} />
    </section>
  );
}
