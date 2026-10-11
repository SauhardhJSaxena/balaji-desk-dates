import { agencyConfig, clientConfig } from "@/data/client";

export function BrandLockup() {
  return <div className="brand-lockup grid w-[min(100%,22rem)] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 rounded-xl border px-4 py-3 sm:gap-5" aria-label="Creative Desk × Balaji Ship Cargo">
    <img src={agencyConfig.companyLogo} alt="Creative Desk" width={200} height={200} fetchPriority="high" className="h-14 w-full min-w-0 object-contain sm:h-16" />
    <span aria-hidden="true" className="font-mono text-lg">×</span>
    <img src={clientConfig.companyLogo} alt="Balaji Ship Cargo Ltd." width={346} height={125} fetchPriority="high" className="h-14 w-full min-w-0 object-contain sm:h-16" />
  </div>;
}