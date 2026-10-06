import { createFileRoute } from "@tanstack/react-router";
import { ContentCalendar } from "@/components/content-calendar";
import { ControlEntry } from "@/components/control-entry";
import { ThemeToggle } from "@/components/theme-toggle";
import { ClientContact } from "@/components/client-contact";
import { agencyConfig, clientConfig } from "@/data/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Content Calendar — Creative Desk × Balaji Ship Cargo" },
      { name: "description", content: "Balaji Ship Cargo's monthly content schedule, managed by Creative Desk." },
      { property: "og:title", content: "Content Calendar — Creative Desk × Balaji Ship Cargo" },
      { property: "og:description", content: "View scheduled, published, and missed content in one monthly calendar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="min-h-screen bg-background px-4 py-6 text-foreground sm:px-6 sm:py-7 lg:px-10 lg:py-8">
      <div className="mx-auto mb-3 flex max-w-[1400px] justify-end"><ThemeToggle /></div>
      <header className="mx-auto mb-6 flex max-w-[1400px] flex-col items-center text-center">
        <div className="flex items-center gap-4 sm:gap-7">
          <div className="flex h-16 w-24 items-center justify-center sm:h-20 sm:w-32">
            <img src={agencyConfig.companyLogo} alt="Creative Desk" className="max-h-full max-w-full object-contain" />
          </div>
          <span aria-hidden="true" className="font-mono text-lg text-muted-foreground">×</span>
          <div className="flex h-16 w-28 items-center justify-center sm:h-20 sm:w-36">
            <img src={clientConfig.companyLogo} alt="Balaji Ship Cargo Ltd." className="max-h-full max-w-full object-contain" />
          </div>
        </div>
        <h1 className="mt-4 font-mono text-[10px] uppercase text-muted-foreground sm:text-xs">Content Operations Manifest</h1>
      </header>
      <ContentCalendar />
      <ClientContact />
      <footer className="mx-auto mt-10 flex max-w-[1400px] flex-col gap-2 border-t border-border pt-5 font-mono text-[9px] uppercase text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span>Managed by Creative Desk</span>
        <span>Creative Desk</span>
      </footer>
      <ControlEntry />
    </main>
  );
}
