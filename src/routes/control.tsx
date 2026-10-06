import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { AdminCalendar } from "@/components/admin-calendar";
import { ThemeToggle } from "@/components/theme-toggle";
import { ControlNotes } from "@/components/control-notes";
import { agencyConfig, clientConfig } from "@/data/client";
import { adminStatus, lockControl } from "@/lib/content.functions";

export const Route = createFileRoute("/control")({
  ssr: false,
  beforeLoad: async () => {
    const { admin } = await adminStatus();
    if (!admin) throw redirect({ to: "/" });
  },
  head: () => ({
    meta: [
      { title: "Control Dashboard — Creative Desk" },
      { name: "description", content: "Manage Balaji Ship Cargo's content schedule and creatives." },
      { property: "og:title", content: "Control Dashboard — Creative Desk" },
      { property: "og:description", content: "Private content management for Creative Desk." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ControlPage,
});

function ControlPage() {
  const lock = useServerFn(lockControl);
  const navigate = useNavigate();
  const qc = useQueryClient();
  return (
    <main className="min-h-screen bg-background px-4 py-6 text-foreground sm:px-6 lg:px-10">
      <header className="mx-auto mb-6 flex max-w-[1400px] flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <img src={agencyConfig.companyLogo} alt="Creative Desk" className="h-9 object-contain" />
          <span className="font-mono text-muted-foreground">×</span>
          <img src={clientConfig.companyLogo} alt="Balaji Ship Cargo Ltd." className="h-8 object-contain" />
          <div className="ml-2 hidden sm:block">
            <h1 className="text-sm font-semibold">Control Dashboard</h1>
            <p className="font-mono text-[9px] uppercase text-muted-foreground">Click any date to add or edit content</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ThemeToggle />
          <Button asChild variant="ghost" size="sm" className="rounded-full"><Link to="/">Client view</Link></Button>
          <Button variant="outline" size="sm" className="glass-control rounded-full" onClick={async () => { await lock(); qc.clear(); navigate({ to: "/", replace: true }); }}><LogOut />Log out</Button>
        </div>
      </header>
      <AdminCalendar />
      <ControlNotes />
      <footer className="mx-auto mt-6 max-w-[1400px] border-t border-border py-5 font-mono text-[10px] uppercase text-muted-foreground">Creative Desk</footer>
      <Toaster position="bottom-center" />
    </main>
  );
}
