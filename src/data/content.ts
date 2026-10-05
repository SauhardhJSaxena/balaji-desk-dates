// Content entry shape shared by the client calendar and the Control Dashboard.
// Entries are stored in the project database and managed from /control.
export type ContentFormat = "Static Post" | "Reel";
export type PublicationStatus = "scheduled" | "published" | "missed";

export type ContentEntry = {
  id: string;
  clientId: string;
  title: string;
  format: ContentFormat;
  scheduledDate: string;
  scheduledTime?: string | undefined;
  platform: string;
  publicationStatus: PublicationStatus;
  actualPublicationDate?: string | undefined;
  brief: string;
  assetPath?: string | undefined;
  assetType?: "image" | "video" | undefined;
  creativeAssetUrl?: string | undefined;
  publishedPostUrl?: string | undefined;
};

export type EffectiveStatus = "published" | "missed" | "scheduled";

export function getStatus(entry: ContentEntry, now = new Date()): EffectiveStatus {
  if (entry.publicationStatus === "published") return "published";
  if (entry.publicationStatus === "missed") return "missed";
  const time = entry.scheduledTime ? `${entry.scheduledTime}:00` : "23:59:59";
  const deadline = new Date(`${entry.scheduledDate}T${time}+05:30`);
  return now > deadline ? "missed" : "scheduled";
}

export function getDateStatus(entries: ContentEntry[]): EffectiveStatus | undefined {
  if (!entries.length) return undefined;
  const statuses = entries.map((entry) => getStatus(entry));
  if (statuses.includes("missed")) return "missed";
  if (statuses.every((status) => status === "published")) return "published";
  return "scheduled";
}
