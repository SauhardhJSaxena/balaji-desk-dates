import { AlertTriangle, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Shown when the calendar request fails, so a failure never looks like an empty month. */
export function EntriesError({ message, onRetry, retrying }: { message?: string; onRetry: () => void; retrying?: boolean }) {
  return (
    <div role="alert" className="glass-panel mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-destructive/40 px-4 py-3 text-sm">
      <span className="flex items-center gap-2 text-destructive"><AlertTriangle className="size-4 shrink-0" />{message || "Content could not be loaded."} The calendar below may be incomplete.</span>
      <Button size="sm" variant="outline" className="rounded-full" onClick={onRetry} disabled={retrying}><RotateCw className={retrying ? "animate-spin" : undefined} />Retry</Button>
    </div>
  );
}
