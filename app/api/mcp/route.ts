import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import { awards, certifications, education, experience, profile, projects, skills } from "@/lib/content";
import { JobDescription, runFitCheck } from "@/lib/ai/fit";
import { aiEnabled, rateLimited } from "@/lib/ai/server";

// Public, read-only MCP server so AI assistants (Claude, Cursor, …) can query Parth's profile directly.
// Every tool except check_job_fit returns static data from lib/content.ts, so it costs nothing to run.

const json = (data: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] });
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

function searchProfile(query: string) {
  const q = query.toLowerCase().trim();
  const hits: { where: string; text: string }[] = [];
  for (const s of skills) for (const item of s.items) if (item.toLowerCase().includes(q)) hits.push({ where: `Skills · ${s.group}`, text: item });
  for (const r of experience) {
    for (const p of r.points) if (p.toLowerCase().includes(q)) hits.push({ where: `${r.title}, ${r.company}`, text: p });
    for (const t of r.stack) if (t.toLowerCase().includes(q)) hits.push({ where: `${r.company} stack`, text: t });
  }
  for (const p of projects) if (`${p.title} ${p.description} ${p.stack.join(" ")}`.toLowerCase().includes(q)) hits.push({ where: `Project · ${p.title}`, text: p.description });
  for (const c of certifications) if (c.toLowerCase().includes(q)) hits.push({ where: "Certification", text: c });
  // Same item can match several ways; keep each once.
  return hits.filter((h, i) => hits.findIndex((o) => o.where === h.where && o.text === h.text) === i);
}

const handler = createMcpHandler(
  (server) => {
    server.registerTool(
      "get_profile",
      {
        title: "Get profile",
        description: "Parth Solanki's summary, role, location, availability and contact details.",
        annotations: readOnly,
      },
      async () =>
        json({
          name: profile.name,
          role: profile.role,
          summary: profile.summary,
          location: profile.location,
          availability: `${profile.availability}. Open to Vadodara, Ahmedabad, Bengaluru, Pune or remote.`,
          email: profile.email,
          linkedin: profile.linkedin,
          resume: "Available as a PDF on the portfolio website.",
          education: `${education.degree}, ${education.school}, ${education.period}, ${education.grade}`,
          recognition: awards,
        }),
    );

    server.registerTool(
      "get_experience",
      {
        title: "Get work experience",
        description: "Parth's roles with dates, responsibilities and technologies, most recent first.",
        annotations: readOnly,
      },
      async () => json(experience),
    );

    server.registerTool(
      "get_projects",
      {
        title: "Get projects",
        description: "Projects Parth has built or is building, with descriptions and technologies. Client code is confidential.",
        annotations: readOnly,
      },
      async () => json(projects),
    );

    server.registerTool(
      "search_skills",
      {
        title: "Search skills",
        description:
          "Check whether a technology or topic appears anywhere in Parth's profile (skills, experience, projects, certifications). Returns the matching evidence, or says it is not listed.",
        inputSchema: z.object({ query: z.string().trim().min(2).max(60).describe("A technology or topic, e.g. 'Kafka' or 'Angular'") }),
        annotations: readOnly,
      },
      async ({ query }) => {
        const hits = searchProfile(query);
        return json(
          hits.length
            ? { query, listed: true, evidence: hits.slice(0, 12) }
            : {
                query,
                listed: false,
                note: "Not listed on Parth's profile. That means it isn't on his CV, not necessarily that he has never used it.",
                skills: skills.map((s) => `${s.group}: ${s.items.join(", ")}`),
              },
        );
      },
    );

    server.registerTool(
      "check_job_fit",
      {
        title: "Check job fit",
        description:
          "Compare a job description with Parth's profile. Returns an honest fit rating with evidence-backed matches, partial matches and gaps. Uses an AI model, so it is rate-limited.",
        inputSchema: z.object({ job_description: JobDescription.describe("The full job description text (80 to 8,000 characters)") }),
        annotations: { ...readOnly, idempotentHint: false, openWorldHint: true },
      },
      async ({ job_description }) => {
        if (!aiEnabled()) return { ...json({ error: "The AI fit check is offline right now." }), isError: true };
        const outcome = await runFitCheck(job_description);
        if (!outcome.ok) return { ...json({ error: "Couldn't analyse that job description right now. Try again shortly." }), isError: true };
        return json(outcome.result);
      },
    );
  },
  { serverInfo: { name: "parth-solanki-portfolio", version: "1.0.0" } },
);

// The job-fit tool calls a paid model, so cap it per visitor before handing the request to MCP.
async function guarded(req: Request) {
  if (req.method === "POST") {
    const body = await req.clone().json().catch(() => null);
    const calls = Array.isArray(body) ? body : [body];
    const fitCall = calls.some((m) => m?.method === "tools/call" && m?.params?.name === "check_job_fit");
    if (rateLimited(req, "mcp", 60)) return Response.json({ error: "Too many requests. Please slow down." }, { status: 429 });
    if (fitCall && rateLimited(req, "fit", 4)) {
      return Response.json({ error: "Too many job-fit checks. Please wait a minute." }, { status: 429 });
    }
  }
  return handler(req);
}

export { guarded as GET, guarded as POST, guarded as DELETE };
