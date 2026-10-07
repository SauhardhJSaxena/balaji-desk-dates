import { describe, expect, it } from "vitest";
import { querySchema } from "@/lib/query-schema";

const valid = { name: "Client", email: "client@example.com", subject: "Schedule query", message: "Please review this date.", requestId: "12345678-1234-4234-8234-123456789012" };
describe("Query validation", () => {
  it("accepts and trims valid query fields", () => {
    expect(querySchema.parse({ ...valid, name: " Client " }).name).toBe("Client");
  });
  it("rejects missing fields, invalid email, oversized messages and header injection", () => {
    for (const fields of [{ name: " " }, { email: "not-an-email" }, { subject: "" }, { message: "" }, { message: "x".repeat(5001) }, { subject: "Question\r\nBcc: other@example.com" }]) {
      expect(querySchema.safeParse({ ...valid, ...fields }).success).toBe(false);
    }
  });
});