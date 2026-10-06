import balajiLogo from "@/assets/balaji-ship-cargo-logo.png.asset.json";
import creativeDeskLogo from "@/assets/creative-desk-logo.png.asset.json";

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
  companyLogo: creativeDeskLogo.url,
  contactEmail: "",
};

export const clientConfig: ClientConfig = {
  id: "balaji-ship-cargo",
  companyName: "Balaji Ship Cargo Ltd.",
  companyLogo: balajiLogo.url,
  contactEmail: "Contact email — add when available",
  phoneNumber: "Phone number — add when available",
  brandInformation: "Reusable client brand details — add when available",
};