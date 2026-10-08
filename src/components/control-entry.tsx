import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { agencyConfig } from "@/data/client";
import { adminStatus, unlockControl } from "@/lib/content.functions";

const MESSAGES = {
  invalid: "Incorrect password. Please try again.",
  config: "Control login is not configured on this site address. Use the official dashboard link.",
  session: "Password accepted, but your browser did not keep the login. Allow cookies for this site and try again.",
  network: "Could not reach the server. Check your connection and try again.",
} as const;

export function ControlEntry() {
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<keyof typeof MESSAGES | null>(null);
  const [busy, setBusy] = useState(false);
  const unlock = useServerFn(unlockControl);
  const status = useServerFn(adminStatus);
  const navigate = useNavigate();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await unlock({ data: { password } });
      if (!res.ok) { setError(res.reason); return; }
      // Confirm the session cookie actually stuck before navigating, so a
      // dropped cookie never looks like "nothing happened".
      const check = await status();
      if (!check.admin) { setError(check.configured ? "session" : "config"); return; }
      setOpen(false);
      setPassword("");
      await navigate({ to: "/control" });
    } catch {
      setError("network");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button type="button" variant="outline" size="icon" onClick={() => setOpen(true)} aria-label="Open Control Dashboard" title="Control Dashboard" className="glass-control fixed bottom-4 right-4 z-40 grid size-11 place-items-center rounded-full opacity-80 transition-opacity hover:opacity-100 focus-visible:opacity-100">
        <img src={agencyConfig.companyLogo} alt="" className="size-6 object-contain" />
      </Button>
      <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setError(false); setPassword(""); } }}>
        <DialogContent className="glass-panel rounded-3xl sm:max-w-sm">
          <DialogHeader className="items-center text-center sm:text-center">
            <img src={agencyConfig.companyLogo} alt="" className="mb-1 h-10 object-contain" />
            <DialogTitle>Control Dashboard</DialogTitle>
            <DialogDescription>Enter the password to manage content.</DialogDescription>
          </DialogHeader>
          <form onSubmit={onSubmit} className="mx-auto w-full max-w-64 space-y-3 text-center">
            <Label htmlFor="control-password" className="justify-center">Password</Label>
            <div className="relative">
              <Input id="control-password" type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" autoFocus className="rounded-full pr-9 text-center" aria-invalid={error} />
              <Button type="button" variant="ghost" size="icon" onClick={() => setShow((s) => !s)} className="absolute inset-y-0 right-0 grid w-9 place-items-center rounded-full text-muted-foreground hover:text-foreground" aria-label={show ? "Hide password" : "Show password"}>
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </Button>
            </div>
            {error && <p role="alert" className="text-xs text-destructive">Incorrect password. Please try again.</p>}
            <Button type="submit" disabled={busy || !password} className="w-full rounded-full">{busy && <Loader2 className="animate-spin" />}Unlock</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
