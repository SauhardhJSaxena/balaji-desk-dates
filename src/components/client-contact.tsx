import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { agencyConfig } from "@/data/client";

export function ClientContact() {
  const email = agencyConfig.contactEmail;
  const href = email ? `mailto:${email}?subject=Dashboard%20Query` : undefined;
  return <section aria-label="Contact Creative Desk" className="mx-auto mt-6 max-w-[1400px]">
    <div className="glass-panel flex flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-primary"><Mail className="size-4" /></span>
        <div className="min-w-0"><p className="mb-1 font-mono text-[10px] uppercase text-muted-foreground">Creative Desk</p>
          {href ? <a href={href} className="break-all text-sm font-medium underline-offset-4 hover:underline">{email}</a> : <span className="text-sm text-muted-foreground">[YOUR_EMAIL]</span>}
        </div>
      </div>
      {href ? <Button asChild className="rounded-full"><a href={href}><Mail />Email Me</a></Button> : <Button disabled className="rounded-full" title="Email address not provided"><Mail />Email Me</Button>}
    </div>
    <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">For any queries or additions, please email me using the button above.</p>
  </section>;
}