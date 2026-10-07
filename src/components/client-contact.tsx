import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CircleCheck, Loader2, Mail, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { agencyConfig, clientConfig } from "@/data/client";
import { querySchema } from "@/lib/query-schema";
import { sendQuery } from "@/lib/query.functions";

export function ClientContact() {
  const [open, setOpen] = useState(false);
  const [fields, setFields] = useState({ name: clientConfig.companyName, email: /^\S+@\S+\.\S+$/.test(clientConfig.contactEmail) ? clientConfig.contactEmail : "", subject: "", message: "" });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [accepted, setAccepted] = useState(false);
  const busy = useRef(false);
  const requestId = useRef<string | null>(null);
  const submitQuery = useServerFn(sendQuery);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy.current || accepted) return;
    requestId.current ??= crypto.randomUUID();
    const parsed = querySchema.safeParse({ ...fields, requestId: requestId.current });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Please check the fields."); return; }
    busy.current = true; setPending(true); setError("");
    try {
      const result = await submitQuery({ data: parsed.data });
      if (result.accepted) setAccepted(true);
      else setError(result.message);
    } catch { setError("Your query could not be sent. Please try again."); }
    finally { busy.current = false; setPending(false); }
  }
  return <section aria-label="Contact Creative Desk" className="mx-auto mt-6 max-w-[1400px]">
    <div className="glass-panel grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-primary"><Mail className="size-4" /></span>
        <div className="min-w-0"><p className="mb-1 font-mono text-[10px] uppercase text-muted-foreground">Creative Desk</p><p className="break-words text-sm font-medium">{agencyConfig.contactEmail || "Queries & additions"}</p></div>
      </div>
      <Button className="rounded-full" onClick={() => { setOpen(true); setError(""); }}><Mail /><span>Raise a Query</span></Button>
    </div>
    <Dialog open={open} onOpenChange={(next) => { if (!pending) setOpen(next); }}>
      <DialogContent className="glass-panel max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] overflow-y-auto rounded-3xl sm:max-w-lg">
        <DialogHeader className="pr-8 text-left"><DialogTitle>Raise a Query</DialogTitle><DialogDescription>Creative Desk × Balaji Ship Cargo</DialogDescription></DialogHeader>
        {accepted ? <div role="status" className="flex items-center gap-3 py-5"><CircleCheck className="size-5 text-published" /><p>Your query has been accepted for sending.</p></div> : <form onSubmit={submit} className="min-w-0 space-y-4">
          <p className="text-xs leading-relaxed text-muted-foreground">Sending is not configured yet: Creative Desk’s recipient address and a verified sender domain are required.</p>
          {(["name", "email", "subject"] as const).map((key) => <div key={key} className="space-y-2"><Label htmlFor={`query-${key}`}>{key === "name" ? "Name" : key === "email" ? "Email" : "Subject"}</Label><Input id={`query-${key}`} type={key === "email" ? "email" : "text"} autoComplete={key === "subject" ? "off" : key} required maxLength={key === "name" ? 100 : key === "email" ? 254 : 160} value={fields[key]} disabled={pending} onChange={(event) => { requestId.current = null; setFields({ ...fields, [key]: event.target.value }); }} /></div>)}
          <div className="space-y-2"><Label htmlFor="query-message">Message</Label><Textarea id="query-message" required rows={5} maxLength={5000} value={fields.message} disabled={pending} onChange={(event) => { requestId.current = null; setFields({ ...fields, message: event.target.value }); }} /></div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="flex justify-end"><Button type="submit" disabled={pending}>{pending ? <Loader2 className="animate-spin" /> : <Send />}{pending ? "Sending…" : "Send Query"}</Button></div>
        </form>}
      </DialogContent>
    </Dialog>
  </section>;
}
