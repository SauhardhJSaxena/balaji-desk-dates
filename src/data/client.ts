import balajiLogo from "@/assets/balaji-ship-cargo-logo.webp.asset.json";
import creativeDeskLogo from "@/assets/creative-desk-logo.webp.asset.json";

// External hosts do not implement Lovable's same-origin asset service.
const assetUrl = (path: string) => new URL(path, "https://balaji-ship-cargo.lovable.app").href;

export type ClientConfig = {
  id: string;
  companyName: string;
  companyLogo: string;
  contactEmail: string;
  phoneNumber: string;
  brandInformation: string;
};

export const agencyConfig = {
  companyName: "Creative Desk",
  companyLogo: assetUrl(creativeDeskLogo.url),
  contactEmail: "",
};

export const clientConfig: ClientConfig = {
  id: "balaji-ship-cargo",
  companyName: "Balaji Ship Cargo Ltd.",
  companyLogo: assetUrl(balajiLogo.url),
  contactEmail: "Contact email — add when available",
  phoneNumber: "Phone number — add when available",
  brandInformation: "Reusable client brand details — add when available",
};