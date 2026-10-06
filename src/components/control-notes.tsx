import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Loader2, NotebookPen, RotateCcw, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getReminders, saveReminders } from "@/lib/reminders.functions";

export function ControlNotes() {
  const queryClient = useQueryClient();
  const get = useServerFn(getReminders);
  const save = useServerFn(saveReminders);
  const query = useQuery({ queryKey: ["control-reminders"], queryFn: () => get(), refetchOnWindowFocus: false, retry: false });
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const value = draft ?? query.data?.body ?? "";
  const dirty = draft !== null && draft !== query.data?.body;
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  async function onSave() {
    if (!query.data) return;
    setSaving(true); setError(null);
    try {
      const result = await save({ data: { body: value, expectedUpdatedAt: query.data.updatedAt } });
      queryClient.setQueryData(["control-reminders"], result);
      setDraft(null); setSaved(true);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save notes. Please try again."); }
    finally { setSaving(false); }
  }
  return <section aria-labelledby="reminders-title" className="glass-panel mx-auto mt-6 max-w-[1400px] p-5 sm:p-6">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full bg-accent text-primary"><NotebookPen className="size-5" /></span><div><h2 id="reminders-title" className="text-base font-semibold">Notes & reminders</h2><p className="mt-0.5 text-xs text-muted-foreground">Private · Creative Desk</p></div></div>
      <div className="flex items-center gap-3"><span role="status" className="text-xs text-muted-foreground">{saving ? "Saving…" : dirty ? "Unsaved changes" : saved ? "Saved" : query.data?.updatedAt ? "Saved notes" : ""}</span><Button onClick={onSave} disabled={!dirty || saving || !query.data} className="rounded-full">{saving ? <Loader2 className="animate-spin" /> : saved && !dirty ? <Check /> : <Save />}Save notes</Button></div>
    </div>
    {query.isPending ? <div className="flex h-36 items-center justify-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Loading notes…</div> : query.isError ? <div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-destructive">Notes couldn’t be loaded.<Button variant="outline" onClick={() => query.refetch()}><RotateCcw />Retry</Button></div> : <Textarea aria-label="Private reminders" value={value} onChange={(e) => { setDraft(e.target.value); setSaved(false); }} maxLength={10000} rows={5} disabled={saving} className="min-h-36 resize-y rounded-2xl bg-background/50 p-4 text-sm leading-relaxed" placeholder="Write your reminders for later…" />}
    {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
  </section>;
}