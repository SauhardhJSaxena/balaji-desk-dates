import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdmin } from "./admin-session.server";

export type ReviewIssue = { date: string; title: string; severity: "high" | "medium" | "low"; problem: string; suggestion: string };
export type ReviewResult = { summary: string; issues: ReviewIssue[] };

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "issues"],
  properties: {
    summary: { type: "string" },
    issues: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["date", "title", "severity", "problem", "suggestion"],
        properties: {
          date: { type: "string" },
          title: { type: "string" },
          severity: { type: "string", enum: ["high", "medium", "low"] },
          problem: { type: "string" },
          suggestion: { type: "string" },
        },
      },
    },
  },
};

export const reviewCalendar = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ month: z.string().regex(/^\d{4}-\d{2}$/) }).parse(d))
  .handler(async ({ data }): Promise<ReviewResult> => {
    await requireAdmin();
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) throw new Error("AI review is not configured on this site address.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [y, m] = data.month.split("-").map(Number);
    const end = new Date(Date.UTC(y!, m!, 0)).getUTCDate();
    const { data: rows, error } = await supabaseAdmin
      .from("content_entries")
      .select("title,format,scheduled_date,scheduled_time,platform,status,actual_publication_date,brief,asset_path,published_post_url")
      .gte("scheduled_date", `${data.month}-01`)
      .lte("scheduled_date", `${data.month}-${String(end).padStart(2, "0")}`)
      .order("scheduled_date");
    if (error) {
      console.error("[review] load failed:", error.message);
      throw new Error("Calendar entries could not be loaded for review.");
    }
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
    const entries = rows.map((r) => ({
      date: r.scheduled_date, time: r.scheduled_time, title: r.title, format: r.format, platform: r.platform,
      status: r.status, actualPublicationDate: r.actual_publication_date, brief: r.brief,
      creativeUploaded: !!r.asset_path, publishedPostUrl: r.published_post_url,
    }));

    const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}`, "X-Lovable-AIG-SDK": "fetch" },
      body: JSON.stringify({
        model: "openai/gpt-6-astra",
        stream: true,
        store: false,
        reasoning: { effort: "low" },
        instructions:
          "You review a social media content calendar exactly as a client (Balaji Ship Cargo) will see it on their dashboard. Each entry shows title, format, scheduled date/time, platform, status, brief, actual publication date and a View Static/View Reel button (or 'Creative not uploaded yet'). Identify confusing or missing details: vague or empty titles/briefs, missing times, published entries without actual publication date or post URL, past entries still 'scheduled', creatives missing close to the date, inconsistent formats/platforms, duplicates, gaps in posting cadence. Be concrete and concise (max 2 sentences per field, at most 12 issues). Use the entry date (YYYY-MM-DD) or the month for general issues. Summary: one or two sentences.",
        input: `Today (Asia/Kolkata): ${today}\nMonth: ${data.month}\nEntries:\n${JSON.stringify(entries)}`,
        text: { format: { type: "json_schema", name: "calendar_review", strict: true, schema } },
      }),
    });
    if (!res.ok || !res.body) {
      const body = await res.text().catch(() => "");
      console.error("[review] gateway error", res.status, body.slice(0, 300));
      if (res.status === 429) throw new Error("AI review is busy right now. Please try again in a minute.");
      if (res.status === 402) throw new Error("AI credits are used up. Add credits to the workspace to run reviews.");
      throw new Error("AI review failed. Please try again later.");
    }
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "", text = "", refusal = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;
        try {
          const ev = JSON.parse(payload);
          if (ev.type === "response.output_text.delta") text += ev.delta;
          else if (ev.type === "response.refusal.delta") refusal += ev.delta;
          else if (ev.type === "error" || ev.type === "response.failed") {
            console.error("[review] stream error", JSON.stringify(ev).slice(0, 300));
            throw new Error("AI review failed. Please try again later.");
          }
        } catch (e) {
          if (e instanceof Error && e.message.startsWith("AI review")) throw e;
        }
      }
    }
    if (refusal) throw new Error("The AI declined to review this calendar.");
    try {
      return JSON.parse(text) as ReviewResult;
    } catch {
      console.error("[review] unparsable output", text.slice(0, 300));
      throw new Error("AI review returned an unreadable result. Please try again.");
    }
  });
