import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Eye, Loader2, ScanSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ContentCalendar } from "@/components/content-calendar";
import { reviewCalendar, type ReviewResult } from "@/lib/review.functions";

function currentMonth() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit" }).format(new Date());
}

const tone = { high: "text-missed", medium: "text-foreground", low: "text-muted-foreground" } as const;

export function ClientPreviewReview() {
  const review = useServerFn(reviewCalendar);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [month, setMonth] = useState(currentMonth);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ReviewResult | null>(null);

  async function run() {
    if (loading) return;
    setLoading(true); setError(null); setResult(null);
    try { setResult(await review({ data: { month } })); }
    catch (e) { setError(e instanceof Error ? e.message : "AI review failed."); }
    finally { setLoading(false); }
  }

  return (
    <section className="glass-panel mx-auto mt-6 max-w-[1400px] rounded-3xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">Client preview & AI review</h2>
          <p className="text-xs text-muted-foreground">See the calendar exactly as the client does, and let AI flag confusing or missing details.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="glass-control rounded-full" onClick={() => setPreviewOpen(true)}><Eye />Preview as client</Button>
          <Input type="month" aria-label="Month to review" value={month} onChange={(e) => setMonth(e.target.value)} className="h-9 w-40 rounded-full" />
          <Button size="sm" className="rounded-full" onClick={run} disabled={loading || !month}>
            {loading ? <Loader2 className="animate-spin" /> : <ScanSearch />}{loading ? "Reviewing…" : "Review with AI"}
          </Button>
        </div>
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-missed">{error}</p>}
      {result && (
        <div className="mt-4 space-y-3">
          <p className="text-sm">{result.summary}</p>
          {result.issues.length === 0 ? (
            <p className="text-sm text-muted-foreground">No issues found for this month.</p>
          ) : (
            <ul className="space-y-2">
              {result.issues.map((i, n) => (
                <li key={n} className="rounded-xl border border-border p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`font-mono text-[10px] uppercase ${tone[i.severity]}`}>{i.severity}</span>
                    <span className="font-mono text-[10px] text-muted-foreground">{i.date}</span>
                    <span className="font-medium">{i.title}</span>
                  </div>
                  <p className="mt-1">{i.problem}</p>
                  <p className="mt-1 text-muted-foreground">Suggestion: {i.suggestion}</p>
                </li>
              ))}
            </ul>
          )}
          <p className="text-[11px] text-muted-foreground">AI suggestions can be wrong — check before editing.</p>
        </div>
      )}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-5xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Client view preview</DialogTitle>
            <DialogDescription>Read-only — this is what Balaji Ship Cargo sees, including your latest saved changes.</DialogDescription>
          </DialogHeader>
          <ContentCalendar />
        </DialogContent>
      </Dialog>
    </section>
  );
}
