import { z } from "zod";

// Shared by the API route (as the structured-output schema) and the UI (as the response type).
export const FitResult = z.object({
  fit: z.enum(["strong", "good", "partial", "low"]),
  summary: z.string(),
  strong: z.array(z.object({ requirement: z.string(), evidence: z.string() })),
  partial: z.array(z.object({ requirement: z.string(), detail: z.string() })),
  gaps: z.array(z.object({ requirement: z.string(), note: z.string() })),
});

export type FitResult = z.infer<typeof FitResult>;
