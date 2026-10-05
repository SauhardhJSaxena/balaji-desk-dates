export type ContentFormat = "Static Post" | "Reel";
export type PublicationStatus = "scheduled" | "published";

export type ContentEntry = {
  id: string;
  clientId: string;
  title: string;
  format: ContentFormat;
  scheduledDate: string;
  scheduledTime?: string;
  platform: string;
  publicationStatus: PublicationStatus;
  actualPublicationDate?: string;
  brief: string;
  creativeAssetUrl?: string;
  publishedPostUrl?: string;
};

function dateInRelativeMonth(monthOffset: number, day: number) {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() + monthOffset, day);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}-${String(day).padStart(2, "0")}`;
}

// Phase 1 sample entries. Replace or extend these objects without changing the calendar UI.
export const contentEntries: ContentEntry[] = [
  {
    id: "BSL-SAMPLE-001",
    clientId: "balaji-ship-cargo",
    title: "Sample: Seamless cargo connections",
    format: "Static Post",
    scheduledDate: dateInRelativeMonth(-1, 8),
    scheduledTime: "10:30",
    platform: "Instagram & LinkedIn",
    publicationStatus: "published",
    actualPublicationDate: `${dateInRelativeMonth(-1, 8)}T10:18:00+05:30`,
    brief: "Sample content highlighting dependable port-to-port cargo coordination.",
  },
  {
    id: "BSL-SAMPLE-002",
    clientId: "balaji-ship-cargo",
    title: "Sample: Behind the shipment",
    format: "Reel",
    scheduledDate: dateInRelativeMonth(-1, 19),
    scheduledTime: "18:00",
    platform: "Instagram",
    publicationStatus: "scheduled",
    brief: "Sample reel following a shipment from documentation through dispatch.",
  },
  {
    id: "BSL-SAMPLE-003",
    clientId: "balaji-ship-cargo",
    title: "Sample: Global reach, local care",
    format: "Static Post",
    scheduledDate: dateInRelativeMonth(0, 2),
    platform: "LinkedIn",
    publicationStatus: "published",
    actualPublicationDate: `${dateInRelativeMonth(0, 2)}T15:45:00+05:30`,
    brief: "Sample brand post about coordinating cargo across international routes.",
  },
  {
    id: "BSL-SAMPLE-004",
    clientId: "balaji-ship-cargo",
    title: "Sample: Port operations in motion",
    format: "Reel",
    scheduledDate: dateInRelativeMonth(0, 4),
    scheduledTime: "17:30",
    platform: "Instagram",
    publicationStatus: "scheduled",
    brief: "Sample operational reel showing the movement and scale of port logistics.",
  },
  {
    id: "BSL-SAMPLE-005",
    clientId: "balaji-ship-cargo",
    title: "Sample: Documentation checklist",
    format: "Static Post",
    scheduledDate: dateInRelativeMonth(0, 4),
    scheduledTime: "11:00",
    platform: "LinkedIn",
    publicationStatus: "published",
    actualPublicationDate: `${dateInRelativeMonth(0, 4)}T10:52:00+05:30`,
    brief: "Sample carousel covering the documents clients should prepare before dispatch.",
  },
  {
    id: "BSL-SAMPLE-006",
    clientId: "balaji-ship-cargo",
    title: "Sample: Cargo care spotlight",
    format: "Static Post",
    scheduledDate: dateInRelativeMonth(0, 12),
    scheduledTime: "12:00",
    platform: "Instagram & Facebook",
    publicationStatus: "scheduled",
    brief: "Sample post explaining handling standards for high-value cargo.",
  },
  {
    id: "BSL-SAMPLE-007",
    clientId: "balaji-ship-cargo",
    title: "Sample: Route of the month",
    format: "Reel",
    scheduledDate: dateInRelativeMonth(0, 22),
    scheduledTime: "18:30",
    platform: "Instagram",
    publicationStatus: "scheduled",
    brief: "Sample animated route story connecting key shipping destinations.",
  },
  {
    id: "BSL-SAMPLE-008",
    clientId: "balaji-ship-cargo",
    title: "Sample: Festival logistics message",
    format: "Static Post",
    scheduledDate: dateInRelativeMonth(1, 6),
    scheduledTime: "09:30",
    platform: "Instagram & LinkedIn",
    publicationStatus: "scheduled",
    brief: "Sample seasonal brand message paired with a cargo operations visual.",
  },
  {
    id: "BSL-SAMPLE-009",
    clientId: "balaji-ship-cargo",
    title: "Sample: Team at work",
    format: "Reel",
    scheduledDate: dateInRelativeMonth(1, 18),
    platform: "Instagram",
    publicationStatus: "scheduled",
    brief: "Sample people-led reel introducing the operations team.",
  },
];