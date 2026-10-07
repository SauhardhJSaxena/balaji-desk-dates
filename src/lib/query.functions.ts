import { createServerFn } from "@tanstack/react-start";
import { querySchema } from "./query-schema";

// A dedicated, validated query action. No arbitrary recipient or template is
// accepted from the browser. Wire the fixed managed template after domain setup.
export const sendQuery = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => querySchema.parse(data))
  .handler(async () => ({
    accepted: false as const,
    message: "Queries cannot be sent yet. Creative Desk must configure its recipient email address and set up a verified sender domain.",
  }));