import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { agencyConfig } from "@/data/client";
import { unlockControl } from "@/lib/content.functions";

export function ControlEntry() {
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const unlock = useServerFn(unlockControl);
  const navigate = useNavigate();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(false);
    try {
      const res = await unlock({ data: { password } });
      if (res.ok) {
        setOpen(false);
        setPassword("");
        await navigate({ to: "/control" });
      } else setError(true);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Open Control Dashboard" className="fixed bottom-4 right-4 z-40 grid size-10 place-items-center rounded-full border border-border bg-card/90 opacity-70 shadow-sm backdrop-blur transition-opacity hover:opacity-100 focus-visible:opacity-100">
        <img src={agencyConfig.companyLogo} alt="" className="size-6 object-contain" />
      </button>
      <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setError(false); setPassword(""); } }}>
        <DialogContent className="rounded-sm sm:max-w-sm">
          <DialogHeader className="items-center text-center sm:text-center">
            <img src={agencyConfig.companyLogo} alt="" className="mb-1 h-10 object-contain" />
            <DialogTitle>Control Dashboard</DialogTitle>
            <DialogDescription>Enter the password to manage content.</DialogDescription>
          </DialogHeader>
          <form onSubmit={onSubmit} className="mx-auto w-full max-w-64 space-y-3 text-center">
            <Label htmlFor="control-password" className="justify-center">Password</Label>
            <div className="relative">
              <Input id="control-password" type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" autoFocus className="rounded-sm pr-9 text-center" aria-invalid={error} />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute inset-y-0 right-0 grid w-9 place-items-center text-muted-foreground hover:text-foreground" aria-label={show ? "Hide password" : "Show password"}>
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            {error && <p role="alert" className="text-xs text-destructive">Incorrect password. Please try again.</p>}
            <Button type="submit" disabled={busy || !password} className="w-full rounded-sm">{busy && <Loader2 className="animate-spin" />}Unlock</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
