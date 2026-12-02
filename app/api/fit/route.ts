import { z } from "zod";
import { OFFLINE_MESSAGE, aiEnabled, jsonError, rateLimited } from "@/lib/ai/server";
import { JobDescription, runFitCheck } from "@/lib/ai/fit";

const Body = z.object({ jobDescription: JobDescription });

export async function POST(req: Request) {
  if (!aiEnabled()) return jsonError(503, OFFLINE_MESSAGE);
  if (rateLimited(req, "fit", 4)) return jsonError(429, "Too many checks in a short time. Please wait a minute.");

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(400, "Paste a job description between 80 and 8,000 characters.");

  const outcome = await runFitCheck(parsed.data.jobDescription);
  if (!outcome.ok) {
    return outcome.reason === "unreadable"
      ? jsonError(422, "Couldn't analyse that text. Try pasting just the job description.")
      : jsonError(502, OFFLINE_MESSAGE);
  }
  return Response.json(outcome.result, { headers: { "Cache-Control": "no-store" } });
}
