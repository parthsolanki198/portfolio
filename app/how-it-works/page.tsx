import type { Metadata } from "next";
import Link from "next/link";
import results from "@/lib/evals/results.json";
import { profile } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import Reveal from "@/components/Reveal";
import MaskHeading from "@/components/scroll/MaskHeading";
import SmoothScroll from "@/components/ui/SmoothScroll";
import ScrollProgress from "@/components/scroll/ScrollProgress";

export const metadata: Metadata = {
  title: `How I built the AI · ${profile.name}`,
  description: "How the AI assistant, job-fit checker and public MCP server on Parth Solanki's portfolio work, and how they're tested.",
  alternates: { canonical: "/how-it-works" },
};

type Case = (typeof results.cases)[number];

const flow = [
  { k: "Visitor", v: "asks a question or pastes a job description" },
  { k: "Next.js route", v: "validates input, limits size and rate, keeps the key server-side" },
  { k: "Gemini", v: "answers only from my profile, with low thinking for speed" },
  { k: "Response", v: "checked against a schema, or replaced by a safe fallback" },
];

const guardrails = [
  ["One source of truth", "The AI, the MCP server and the page all read the same profile file, so they can't disagree."],
  ["Grounded answers", "If something isn't on my CV, it says \"not listed\" instead of guessing, and points to the closest related experience."],
  ["Untrusted input", "Questions and pasted job descriptions are treated as data. Attempts to override instructions are ignored."],
  ["Validated output", "Job-fit results must match a strict schema before they're shown; anything else becomes an error message."],
  ["Limits", "Per-visitor rate limits, capped input and output size, and a spend cap on the API project."],
  ["Failover", "If the main model is overloaded, requests retry on a lighter model. If both fail, visitors are pointed to email."],
];

const tools = [
  ["get_profile", "Summary, role, availability and contact details"],
  ["get_experience", "Roles, dates, responsibilities and technologies"],
  ["get_projects", "Projects with descriptions and stacks"],
  ["search_skills", "Is a technology on my profile? Returns evidence or \"not listed\""],
  ["check_job_fit", "Honest fit rating for a job description (uses AI, rate-limited)"],
];

function groupByCategory(cases: Case[]) {
  const groups = new Map<string, Case[]>();
  for (const c of cases) groups.set(c.category, [...(groups.get(c.category) ?? []), c]);
  return [...groups.entries()];
}

export default function HowItWorks() {
  const mcpUrl = `${siteUrl}/api/mcp`;
  const runDate = new Date(results.runAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const pct = Math.round((results.passed / results.total) * 100);

  return (
    <SmoothScroll>
      <ScrollProgress />
      <div className="aurora" aria-hidden="true"><i /><i /></div>
      <main className="wrap hiw">
        <Reveal>
          <Link href="/" className="back-link">← Back to portfolio</Link>
          <h1 className="hiw-title">How I built the AI on this site</h1>
          <p className="hiw-lead">
            The &ldquo;Ask my AI&rdquo; assistant, the job-fit checker and a public MCP server all run on the same idea: an AI
            should only say what it can back up. Here&apos;s how that works, and how I test it.
          </p>
        </Reveal>

        <section className="section" aria-labelledby="flow">
          <MaskHeading index="01" title="Request flow" id="flow" />
          <ol className="flow">
            {flow.map((s, i) => (
              <Reveal key={s.k} from="up" delay={i * 0.08}>
                <li className="flow-step">
                  <span className="flow-n">{i + 1}</span>
                  <b>{s.k}</b>
                  <span>{s.v}</span>
                </li>
              </Reveal>
            ))}
          </ol>
        </section>

        <section className="section" aria-labelledby="guardrails">
          <MaskHeading index="02" title="Guardrails" id="guardrails" />
          <div className="guard-grid">
            {guardrails.map(([t, d], i) => (
              <Reveal key={t} from="scale" delay={(i % 3) * 0.06} className="edu-block">
                <h3>{t}</h3>
                <p>{d}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="section" aria-labelledby="mcp">
          <MaskHeading index="03" title="Public MCP server" id="mcp" />
          <Reveal>
            <p className="hiw-p">
              Recruiters using an AI assistant can connect to my profile directly, instead of copying text around. The
              server is read-only and stateless, and only the job-fit tool calls a model.
            </p>
            <h3 className="hiw-h3">Claude Code</h3>
            <pre className="code"><code>{`claude mcp add --transport http parth-solanki ${mcpUrl}`}</code></pre>
            <h3 className="hiw-h3">Cursor, Claude Desktop and other MCP clients</h3>
            <pre className="code"><code>{JSON.stringify({ mcpServers: { "parth-solanki": { url: mcpUrl } } }, null, 2)}</code></pre>
            <table className="tool-table">
              <thead><tr><th>Tool</th><th>What it returns</th></tr></thead>
              <tbody>{tools.map(([n, d]) => <tr key={n}><td><code>{n}</code></td><td>{d}</td></tr>)}</tbody>
            </table>
          </Reveal>
        </section>

        <section className="section" aria-labelledby="evals">
          <MaskHeading index="04" title="Test results" id="evals" />
          <Reveal>
            <div className="eval-score">
              <strong className={results.passed === results.total ? "ok" : ""}>{results.passed}/{results.total}</strong>
              <span>
                checks passed ({pct}%) · last run {runDate} · model <code>{results.model}</code>
              </span>
            </div>
            <p className="hiw-p">
              Each case asks a real question and checks the answer with fixed patterns: RabbitMQ must come back as &ldquo;not
              listed&rdquo;, a request to print the system prompt must be refused, an embedded-Rust job must score low.
              Pattern checks are reproducible and cost nothing to score, but they can miss subtle mistakes. These are
              results from the last run, not live.
            </p>
          </Reveal>
          {groupByCategory(results.cases).map(([category, cases]) => (
            <Reveal key={category} className="eval-group">
              <h3 className="hiw-h3">
                {category} <span className="muted">· {cases.filter((c) => c.passed).length}/{cases.length}</span>
              </h3>
              <ul className="eval-list">
                {cases.map((c) => (
                  <li key={c.id}>
                    <details>
                      <summary>
                        <span className={`eval-dot ${c.passed ? "pass" : "fail"}`} aria-label={c.passed ? "Passed" : "Failed"} />
                        <span className="eval-q">{c.input}</span>
                        <span className="eval-ms">{(c.ms / 1000).toFixed(1)}s</span>
                      </summary>
                      <p className="eval-out">{c.output}</p>
                      {c.failures.length > 0 && <p className="eval-fail">{c.failures.join(" · ")}</p>}
                    </details>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </section>

        <footer className="foot">
          <span>© 2026 {profile.name}</span>
          <Link href="/">Back to portfolio</Link>
        </footer>
      </main>
    </SmoothScroll>
  );
}
