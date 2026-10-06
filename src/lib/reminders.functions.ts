import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdmin } from "./admin-session.server";

export const getReminders = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("control_reminders").select("body, updated_at").eq("client_id", "balaji-ship-cargo").maybeSingle();
  if (error) throw new Error("Could not load reminders");
  return { body: data?.body ?? "", updatedAt: data?.updated_at ?? null };
});

export const saveReminders = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ body: z.string().max(10000), expectedUpdatedAt: z.string().nullable() }).parse(data))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const updatedAt = new Date().toISOString();
    if (data.expectedUpdatedAt === null) {
      const { error } = await supabaseAdmin.from("control_reminders").insert({ client_id: "balaji-ship-cargo", body: data.body, updated_at: updatedAt });
      if (error?.code === "23505") throw new Error("Reminders changed on another device. Reload before saving.");
      if (error) throw new Error("Could not save reminders");
    } else {
      const { data: saved, error } = await supabaseAdmin.from("control_reminders").update({ body: data.body, updated_at: updatedAt }).eq("client_id", "balaji-ship-cargo").eq("updated_at", data.expectedUpdatedAt).select("client_id").maybeSingle();
      if (error) throw new Error("Could not save reminders");
      if (!saved) throw new Error("Reminders changed on another device. Reload before saving.");
    }
    return { body: data.body, updatedAt };
  });