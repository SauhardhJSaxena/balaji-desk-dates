import { useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { MonthNav } from "@/components/month-nav";
import { CreativeViewer } from "@/components/creative-viewer";
import { StatusBadge } from "@/components/content-calendar";
import { clientConfig } from "@/data/client";
import { getDateStatus, type ContentEntry, type ContentFormat, type PublicationStatus } from "@/data/content";
import { entriesQuery, useEntries } from "@/hooks/use-entries";
import { EntriesError } from "@/components/entries-status";
import { WEEKDAYS, formatDateLabel, groupByDate, isoDate, useMonthCalendar } from "@/lib/calendar";
import { createUploadUrl, deleteEntry, saveEntry } from "@/lib/content.functions";
import { cn } from "@/lib/utils";
import { optimizedCreativeUrl } from "@/lib/creative-delivery";

type Draft = {
  id?: string | undefined;
  title: string;
  format: ContentFormat;
  scheduledDate: string;
  scheduledTime: string;
  platform: string;
  status: PublicationStatus;
  actualPublicationDate: string;
  brief: string;
  assetPath: string | null;
  assetType: "image" | "video" | null;
  previewUrl: string | null;
  publishedPostUrl: string;
};

function toLocalInput(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(d);
  const v = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${v["year"]}-${v["month"]}-${v["day"]}T${v["hour"] === "24" ? "00" : v["hour"]}:${v["minute"]}`;
}

function draftFrom(entry: ContentEntry | null, date: string): Draft {
  return {
    id: entry?.id,
    title: entry?.title ?? "",
    format: entry?.format ?? "Static Post",
    scheduledDate: entry?.scheduledDate ?? date,
    scheduledTime: entry?.scheduledTime ?? "",
    platform: entry?.platform ?? "Instagram",
    status: entry?.publicationStatus ?? "scheduled",
    actualPublicationDate: toLocalInput(entry?.actualPublicationDate),
    brief: entry?.brief ?? "",
    assetPath: entry?.assetPath ?? null,
    assetType: entry?.assetType ?? null,
    previewUrl: entry?.creativeAssetUrl ?? null,
    publishedPostUrl: entry?.publishedPostUrl ?? "",
  };
}

function uploadWithProgress(url: string, file: File, onProgress: (n: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("x-upsert", "true");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error("Upload failed")));
    xhr.onerror = () => reject(new Error("Network error during upload"));
    const form = new FormData();
    // Upload paths are unique; replacements always get a new path.
    form.append("cacheControl", "86400");
    form.append("", file);
    xhr.send(form);
  });
}

function EntryEditor({ draft, setDraft, onCancel, onSaved }: { draft: Draft; setDraft: (d: Draft) => void; onCancel: () => void; onSaved: () => void }) {
  const save = useServerFn(saveEntry);
  const getUpload = useServerFn(createUploadUrl);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft({ ...draft, [k]: v });
  const kind = draft.format === "Reel" ? "video" : "image";

  async function onFile(file: File | undefined) {
    if (!file) return;
    setUploadError(null);
    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");
    if ((kind === "image" && !isImage) || (kind === "video" && !isVideo)) {
      setUploadError(kind === "image" ? "Static posts need an image (JPG, PNG, WEBP or GIF)." : "Reels need a video (MP4, MOV or WEBM).");
      return;
    }
    const max = kind === "image" ? 20 : 100;
    if (file.size > max * 1024 * 1024) {
      setUploadError(`File is too large. Maximum size is ${max} MB.`);
      return;
    }
    try {
      setProgress(0);
      const { path, uploadUrl, previewUrl } = await getUpload({ data: { contentType: file.type, size: file.size, kind } });
      await uploadWithProgress(uploadUrl, file, setProgress);
      setDraft({ ...draft, assetPath: path, assetType: kind, previewUrl: previewUrl ?? URL.createObjectURL(file) });
      toast.success("Creative uploaded — remember to save");
    } catch (e) {
      setUploadError(e instanceof Error && e.message !== "Unauthorized" ? `${e.message}. Please try again.` : "Upload failed. Your session may have expired — unlock again.");
    } finally {
      setProgress(null);
    }
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.title.trim()) { setFormError("Please enter a title or occasion."); return; }
    setSaving(true);
    setFormError(null);
    try {
      await save({
        data: {
          id: draft.id,
          title: draft.title,
          format: draft.format,
          scheduledDate: draft.scheduledDate,
          scheduledTime: draft.scheduledTime || null,
          platform: draft.platform,
          status: draft.status,
          actualPublicationDate: draft.actualPublicationDate ? `${draft.actualPublicationDate}:00+05:30` : null,
          brief: draft.brief,
          assetPath: draft.assetPath,
          assetType: draft.assetType,
          publishedPostUrl: draft.publishedPostUrl.trim() || null,
        },
      });
      toast.success("Entry saved");
      onSaved();
    } catch {
      setFormError("Could not save. Check the fields (e.g. a valid post URL) and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSave} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label>Format</Label>
          <Select value={draft.format} onValueChange={(v) => setDraft({ ...draft, format: v as ContentFormat, ...(draft.assetType && ((v === "Reel") !== (draft.assetType === "video")) ? { assetPath: null, assetType: null, previewUrl: null } : {}) })}>
            <SelectTrigger className="w-full rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="Static Post">Static Post</SelectItem><SelectItem value="Reel">Reel</SelectItem></SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5"><Label>Status</Label>
          <Select value={draft.status} onValueChange={(v) => set("status", v as PublicationStatus)}>
            <SelectTrigger className="w-full rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="scheduled">Scheduled</SelectItem><SelectItem value="published">Published</SelectItem><SelectItem value="missed">Missed</SelectItem></SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5"><Label htmlFor="e-title">Title / occasion</Label><Input id="e-title" value={draft.title} onChange={(e) => set("title", e.target.value)} maxLength={200} className="rounded-xl" placeholder="e.g. Diwali wishes" /></div>
      <div className="space-y-1.5"><Label htmlFor="e-brief">Notes</Label><Textarea id="e-brief" value={draft.brief} onChange={(e) => set("brief", e.target.value)} maxLength={2000} rows={3} className="rounded-xl" placeholder="What is this creative for?" /></div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label htmlFor="e-date">Scheduled date</Label><Input id="e-date" type="date" required value={draft.scheduledDate} onChange={(e) => set("scheduledDate", e.target.value)} className="rounded-xl" /></div>
        <div className="space-y-1.5"><Label htmlFor="e-time">Time (optional, IST)</Label><Input id="e-time" type="time" value={draft.scheduledTime} onChange={(e) => set("scheduledTime", e.target.value)} className="rounded-xl" /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label htmlFor="e-platform">Platform</Label><Input id="e-platform" value={draft.platform} onChange={(e) => set("platform", e.target.value)} maxLength={100} className="rounded-xl" /></div>
        <div className="space-y-1.5"><Label htmlFor="e-pub">Actual publication (IST)</Label><Input id="e-pub" type="datetime-local" value={draft.actualPublicationDate} onChange={(e) => set("actualPublicationDate", e.target.value)} className="rounded-xl" /></div>
      </div>
      <div className="space-y-1.5"><Label htmlFor="e-url">Instagram post / reel URL (optional)</Label><Input id="e-url" type="url" value={draft.publishedPostUrl} onChange={(e) => set("publishedPostUrl", e.target.value)} className="rounded-xl" placeholder="https://www.instagram.com/p/…" /></div>

      <div className="space-y-2 rounded-xl border border-dashed border-border p-3">
        <div className="flex items-center justify-between">
          <Label>Creative ({kind === "image" ? "image, max 20 MB" : "video, max 100 MB"})</Label>
          {draft.assetPath && <Button type="button" variant="ghost" size="sm" className="h-7 text-destructive" onClick={() => setDraft({ ...draft, assetPath: null, assetType: null, previewUrl: null })}><X />Remove</Button>}
        </div>
        {draft.previewUrl && <>
          <Button type="button" variant="ghost" className="h-auto w-full p-0" aria-label="Open creative preview" onClick={() => setPreviewOpen(true)}>
            {draft.assetType === "video" ? <span className="py-4">View Reel</span> : <img src={optimizedCreativeUrl(draft.previewUrl, 420)} decoding="async" onError={(event) => { if (event.currentTarget.src !== draft.previewUrl && draft.previewUrl) event.currentTarget.src = draft.previewUrl; }} alt="Creative preview" className="mx-auto h-52 max-w-full rounded-[12px] object-contain" />}
          </Button>
          <CreativeViewer entry={previewOpen ? { id: draft.id ?? "draft", clientId: clientConfig.id, title: draft.title || "Creative preview", format: draft.format, scheduledDate: draft.scheduledDate, scheduledTime: draft.scheduledTime || undefined, platform: draft.platform, publicationStatus: draft.status, brief: draft.brief, creativeAssetUrl: draft.previewUrl, assetType: draft.assetType ?? undefined } : null} onClose={() => setPreviewOpen(false)} />
        </>}
        {progress !== null && <div className="space-y-1"><Progress value={progress} /><p className="text-center font-mono text-[9px] uppercase text-muted-foreground">Uploading {progress}%</p></div>}
        <label className={cn("flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs font-medium hover:bg-muted", progress !== null && "pointer-events-none opacity-50")}>
          <Upload className="size-3.5" />{draft.assetPath ? "Replace file" : "Upload file"}
          <input type="file" className="sr-only" accept={kind === "image" ? "image/jpeg,image/png,image/webp,image/gif" : "video/mp4,video/quicktime,video/webm"} onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        {uploadError && <p role="alert" className="text-xs text-destructive">{uploadError}</p>}
        <p className="text-[10px] text-muted-foreground">Uploading does not mark the entry as Published — set the status yourself.</p>
      </div>

      {formError && <p role="alert" className="text-xs text-destructive">{formError}</p>}
      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="outline" className="rounded-xl" onClick={onCancel}>Cancel</Button>
        <Button type="submit" className="rounded-xl" disabled={saving || progress !== null}>{saving && <Loader2 className="animate-spin" />}Save</Button>
      </div>
    </form>
  );
}

export function AdminCalendar() {
  const cal = useMonthCalendar();
  const { data: entries = [], isError, error: loadError, refetch, isFetching } = useEntries();
  const qc = useQueryClient();
  const remove = useServerFn(deleteEntry);
  const byDate = useMemo(() => groupByDate(entries), [entries]);
  const [day, setDay] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [toDelete, setToDelete] = useState<ContentEntry | null>(null);
  const list = day ? byDate.get(day) ?? [] : [];
  const refresh = () => qc.invalidateQueries({ queryKey: entriesQuery.queryKey });

  async function confirmDelete() {
    if (!toDelete) return;
    try {
      await remove({ data: { id: toDelete.id } });
      toast.success("Entry deleted");
      refresh();
    } catch {
      toast.error("Could not delete entry");
    }
    setToDelete(null);
  }

  return (
    <section className="mx-auto max-w-[1400px]">
      <MonthNav cal={cal} eyebrow="Editable schedule" />
      {isError && <EntriesError message={loadError?.message} onRetry={() => refetch()} retrying={isFetching} />}
      <div className="glass-panel calendar-shell overflow-x-auto">
        <div className="grid min-w-[350px] grid-cols-7">
          {WEEKDAYS.map((d) => <div key={d} className="border-b border-border bg-muted/40 px-1.5 py-2 font-mono text-[9px] uppercase text-muted-foreground">{d}</div>)}
          {cal.cells.map((date) => {
            const iso = isoDate(date);
            const items = byDate.get(iso) ?? [];
            const inMonth = date.getMonth() === cal.month;
            const status = getDateStatus(items);
            return (
              <Button variant="ghost" key={iso} type="button" onClick={() => { setDay(iso); setDraft(null); }} aria-label={`Edit ${formatDateLabel(iso)}`}
                className={cn("group block h-auto w-full min-h-[4.75rem] whitespace-normal rounded-none calendar-cell border-b border-r border-border/60 p-1.5 text-left hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-ring sm:min-h-[5.25rem]", !inMonth && "bg-muted/25 text-muted-foreground/50", status === "published" && "cell-published", status === "missed" && "cell-missed", status === "scheduled" && "cell-scheduled")}>
                <div className="mb-1 flex items-center justify-between">
                  <span className={cn("text-xs font-medium", iso === cal.todayIso && "grid size-6 place-items-center rounded-full bg-primary text-[11px] text-primary-foreground")}>{String(date.getDate()).padStart(2, "0")}</span>
                  <Plus className="size-3 text-muted-foreground opacity-0 group-hover:opacity-100" />
                </div>
                <div className="space-y-0.5">
                  {items.slice(0, 2).map((e) => <div key={e.id} className="flex items-center gap-1 truncate rounded-xl bg-muted/60 px-1 py-0.5 text-[10px]"><img src={clientConfig.companyLogo} alt="" className="h-3 w-4 shrink-0 object-contain" /><span className="truncate">{e.title}</span></div>)}
                  {items.length > 2 && <p className="pl-1 font-mono text-[9px] text-muted-foreground">+{items.length - 2} more</p>}
                </div>
              </Button>
            );
          })}
        </div>
      </div>

      <Dialog open={!!day} onOpenChange={(o) => { if (!o) { setDay(null); setDraft(null); } }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto glass-panel rounded-3xl sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base">{draft ? (draft.id ? "Edit entry" : "Add entry") : day && formatDateLabel(day)}</DialogTitle>
            <DialogDescription className="font-mono text-[9px] uppercase">{draft ? (day && formatDateLabel(day)) : `${list.length} content ${list.length === 1 ? "entry" : "entries"}`}</DialogDescription>
          </DialogHeader>
          {draft ? (
            <EntryEditor draft={draft} setDraft={setDraft} onCancel={() => setDraft(null)} onSaved={() => { refresh(); setDraft(null); }} />
          ) : (
            <div className="space-y-3">
              {list.map((e) => (
                <div key={e.id} className="flex items-start justify-between gap-3 rounded-xl border border-border p-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2"><span className="font-mono text-[9px] uppercase text-muted-foreground">{e.format}</span><StatusBadge entry={e} /></div>
                    <p className="mt-1 break-words text-sm font-semibold">{e.title}</p>
                    <p className="font-mono text-[9px] uppercase text-muted-foreground">{e.creativeAssetUrl ? "Creative uploaded" : "No creative yet"}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button size="icon" variant="ghost" className="size-8" aria-label={`Edit ${e.title}`} onClick={() => setDraft(draftFrom(e, day ?? isoDate(new Date())))}><Pencil /></Button>
                    <Button size="icon" variant="ghost" className="size-8 text-destructive" aria-label={`Delete ${e.title}`} onClick={() => setToDelete(e)}><Trash2 /></Button>
                  </div>
                </div>
              ))}
              <Button className="w-full rounded-xl" onClick={() => setDraft(draftFrom(null, day ?? isoDate(new Date())))}><Plus />Add Static Post or Reel</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent className="rounded-xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
            <AlertDialogDescription>“{toDelete?.title}” and its uploaded creative will be permanently removed.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
