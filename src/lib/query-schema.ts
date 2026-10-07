import { z } from "zod";

export const querySchema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(254),
  subject: z.string().trim().min(1, "Please enter a subject.").max(160).refine((value) => !/[\r\n]/.test(value), "Subject must be a single line."),
  message: z.string().trim().min(1, "Please enter your message.").max(5000),
  requestId: z.string().uuid(),
});