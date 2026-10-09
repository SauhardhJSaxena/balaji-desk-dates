import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getAdminSession, isAdmin, passwordMatches, requireAdmin } from "./admin-session.server";
import type { ContentEntry } from "@/data/content";

const BUCKET = "creatives";

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

/** Public read client: works on any host that has the publishable backend settings (e.g. external hosting). */
async function publicReader() {
  const { createClient } = await import("@supabase/supabase-js");
  const url = process.env["SUPABASE_URL"] || import.meta.env["VITE_SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"] || import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Missing public backend settings");
  return createClient<import("@/integrations/supabase/types").Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  }) as unknown as Awaited<ReturnType<typeof admin>>;
}

export const listEntries = createServerFn({ method: "GET" }).handler(async (): Promise<ContentEntry[]> => {
  let db: Awaited<ReturnType<typeof admin>>;
  try {
    db = await admin();
  } catch (err) {
    // No admin key on this host (e.g. external hosting): read through public read-only access instead.
    console.warn("[content] admin client unavailable, using public read access:", err instanceof Error ? err.message : err);
    try {
      db = await publicReader();
    } catch (err2) {
      console.error("[content] backend not configured on this host:", err2 instanceof Error ? err2.message : err2);
      throw new Error("Content service is not configured on this site address.");
    }
  }
  const { data, error } = await db.from("content_entries").select("*").order("scheduled_date").order("scheduled_time", { nullsFirst: true });
  if (error) {
    console.error("[content] list failed:", error.code, error.message);
    throw new Error("Content could not be loaded.");
  }
  const paths = data.map((r) => r.asset_path).filter((p): p is string => !!p);
  const urls = new Map<string, string>();
  if (paths.length) {
    const { data: signed, error: signError } = await db.storage.from(BUCKET).createSignedUrls(paths, 60 * 60 * 6);
    if (signError) console.error("[content] signing creatives failed:", signError.message);
    signed?.forEach((s) => s.path && s.signedUrl && urls.set(s.path, s.signedUrl));
  }
  return data.map((r) => ({
    id: r.id,
    clientId: r.client_id,
    title: r.title,
    format: r.format as ContentEntry["format"],
    scheduledDate: r.scheduled_date,
    scheduledTime: r.scheduled_time ?? undefined,
    platform: r.platform,
    publicationStatus: r.status as ContentEntry["publicationStatus"],
    actualPublicationDate: r.actual_publication_date ?? undefined,
    brief: r.brief,
    assetPath: r.asset_path ?? undefined,
    assetType: (r.asset_type as ContentEntry["assetType"]) ?? undefined,
    creativeAssetUrl: r.asset_path ? urls.get(r.asset_path) : undefined,
    publishedPostUrl: r.published_post_url ?? undefined,
  }));
});

function loginConfigured() {
  const secret = process.env["SESSION_SECRET"];
  return Boolean(process.env["ADMIN_PASSWORD"]) && Boolean(secret && secret.length >= 32);
}

export const adminStatus = createServerFn({ method: "GET" }).handler(async () => {
  if (!loginConfigured()) {
    console.error("[control] login is not configured on this host (ADMIN_PASSWORD / SESSION_SECRET missing)");
    return { admin: false, configured: false };
  }
  return { admin: await isAdmin(), configured: true };
});

export const unlockControl = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ password: z.string().max(200) }).parse(d))
  .handler(async ({ data }) => {
    if (!loginConfigured()) {
      console.error("[control] unlock attempted but login is not configured on this host");
      return { ok: false as const, reason: "config" as const };
    }
    if (!passwordMatches(data.password, process.env["ADMIN_PASSWORD"]!)) return { ok: false as const, reason: "invalid" as const };
    const session = await getAdminSession();
    await session.update({ admin: true });
    return { ok: true as const };
  });

export const lockControl = createServerFn({ method: "POST" }).handler(async () => {
  if (!loginConfigured()) return { ok: true };
  const session = await getAdminSession();
  await session.clear();
  return { ok: true };
});

const entrySchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(200),
  format: z.enum(["Static Post", "Reel"]),
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  scheduledTime: z.string().regex(/^\d{2}:\d{2}$/).optional().nullable(),
  platform: z.string().trim().min(1).max(100),
  status: z.enum(["scheduled", "published", "missed"]),
  actualPublicationDate: z.string().max(40).optional().nullable(),
  brief: z.string().max(2000),
  assetPath: z.string().regex(/^entries\/[\w.-]+$/).optional().nullable(),
  assetType: z.enum(["image", "video"]).optional().nullable(),
  publishedPostUrl: z.string().url().max(500).optional().nullable().or(z.literal("")),
});

export const saveEntry = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => entrySchema.parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const db = await admin();
    let previousAsset: string | null = null;
    if (data.id) {
      const { data: prev } = await db.from("content_entries").select("asset_path").eq("id", data.id).maybeSingle();
      previousAsset = prev?.asset_path ?? null;
    }
    const assetChanged = (data.assetPath ?? null) !== previousAsset;
    const row = {
      title: data.title,
      format: data.format,
      scheduled_date: data.scheduledDate,
      scheduled_time: data.scheduledTime || null,
      platform: data.platform,
      status: data.status,
      actual_publication_date: data.actualPublicationDate ? new Date(data.actualPublicationDate).toISOString() : null,
      brief: data.brief,
      asset_path: data.assetPath ?? null,
      asset_type: data.assetPath ? (data.assetType ?? null) : null,
      published_post_url: data.publishedPostUrl || null,
      updated_at: new Date().toISOString(),
      ...(assetChanged && data.assetPath ? { asset_uploaded_at: new Date().toISOString() } : {}),
    };
    const result = data.id
      ? await db.from("content_entries").update(row).eq("id", data.id).select("id").single()
      : await db.from("content_entries").insert(row).select("id").single();
    if (result.error) throw new Error("Could not save entry");
    if (assetChanged && previousAsset) await db.storage.from(BUCKET).remove([previousAsset]);
    return { id: result.data.id };
  });

export const deleteEntry = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const db = await admin();
    const { data: prev } = await db.from("content_entries").select("asset_path").eq("id", data.id).maybeSingle();
    const { error } = await db.from("content_entries").delete().eq("id", data.id);
    if (error) throw new Error("Could not delete entry");
    if (prev?.asset_path) await db.storage.from(BUCKET).remove([prev.asset_path]);
    return { ok: true };
  });

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"];

export const createUploadUrl = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ contentType: z.string(), size: z.number().positive(), kind: z.enum(["image", "video"]) }).parse(d),
  )
  .handler(async ({ data }) => {
    await requireAdmin();
    const allowed = data.kind === "image" ? IMAGE_TYPES : VIDEO_TYPES;
    if (!allowed.includes(data.contentType)) throw new Error("Unsupported file type");
    const max = data.kind === "image" ? 20 * 1024 * 1024 : 100 * 1024 * 1024;
    if (data.size > max) throw new Error("File too large");
    const ext = data.contentType.split("/")[1]!.replace("quicktime", "mov").replace("jpeg", "jpg");
    const path = `entries/${crypto.randomUUID()}.${ext}`;
    const db = await admin();
    const { data: signed, error } = await db.storage.from(BUCKET).createSignedUploadUrl(path);
    if (error || !signed) throw new Error("Could not prepare upload");
    const { data: preview } = await db.storage.from(BUCKET).createSignedUrl(path, 60 * 60 * 6);
    return { path, uploadUrl: signed.signedUrl, previewUrl: preview?.signedUrl ?? null };
  });

export const previewAsset = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ path: z.string().regex(/^entries\/[\w.-]+$/) }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const db = await admin();
    const { data: s } = await db.storage.from(BUCKET).createSignedUrl(data.path, 60 * 60 * 6);
    return { url: s?.signedUrl ?? null };
  });
