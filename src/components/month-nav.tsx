import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MONTHS, type useMonthCalendar } from "@/lib/calendar";

export function MonthNav({ cal, eyebrow }: { cal: ReturnType<typeof useMonthCalendar>; eyebrow: string }) {
  return (
    <div className="mb-3 grid gap-3 lg:grid-cols-[1fr_auto_1fr] lg:items-end">
      <div className="flex items-center gap-2 lg:justify-self-start">
        <Button variant="outline" size="sm" onClick={cal.goToday} className="rounded-sm shadow-none">Today</Button>
        <div className="flex overflow-hidden rounded-sm border border-border bg-background">
          <Button variant="ghost" size="icon" onClick={() => cal.move(-1)} className="size-8 rounded-none border-r border-border" aria-label="Previous month"><ChevronLeft /></Button>
          <Button variant="ghost" size="icon" onClick={() => cal.move(1)} className="size-8 rounded-none" aria-label="Next month"><ChevronRight /></Button>
        </div>
      </div>
      <div className="text-center lg:row-start-1 lg:col-start-2">
        <p className="mb-0.5 font-mono text-[9px] uppercase text-muted-foreground">{eyebrow}</p>
        <h2 className="text-xl font-semibold">{MONTHS[cal.month]} {cal.year}</h2>
      </div>
      <div className="flex items-center gap-2 lg:justify-self-end">
        <Select value={String(cal.month)} onValueChange={(v) => cal.setMonth(Number(v))}>
          <SelectTrigger size="sm" className="w-[8.5rem] rounded-sm shadow-none" aria-label="Select month"><SelectValue /></SelectTrigger>
          <SelectContent>{MONTHS.map((n, i) => <SelectItem key={n} value={String(i)}>{n}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={String(cal.year)} onValueChange={(v) => cal.setYear(Number(v))}>
          <SelectTrigger size="sm" className="w-[6.5rem] rounded-sm shadow-none" aria-label="Select year"><SelectValue /></SelectTrigger>
          <SelectContent>{cal.years.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent>
        </Select>
      </div>
    </div>
  );
}
