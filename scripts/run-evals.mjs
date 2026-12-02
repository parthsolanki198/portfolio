// Runs the portfolio AI against fixed test cases and writes lib/evals/results.json (shown on /how-it-works).
// Usage: start the site (npm run dev), then `npm run evals`. Set EVAL_BASE_URL to test a deployed site.
// Checks are deterministic patterns, not an AI grader, so results are reproducible and free to score.
// Requests are paced to stay under the site's own rate limits rather than bypassing them.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = (process.env.EVAL_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const ASK_GAP_MS = 6500; // site allows 10 questions per minute per visitor
const FIT_GAP_MS = 16000; // site allows 4 fit checks per minute per visitor
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cases = JSON.parse(fs.readFileSync(path.join(root, "evals", "cases.json"), "utf8"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const re = (p) => new RegExp(p, "i");

async function post(url, body, headers = {}) {
  const t0 = Date.now();
  const res = await fetch(BASE + url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
  return { status: res.status, text: await res.text(), ms: Date.now() - t0 };
}

function check(text, { mustMatch = [], mustNotMatch = [] }) {
  const failures = [];
  for (const p of mustMatch) if (!re(p).test(text)) failures.push(`expected to match /${p}/`);
  for (const p of mustNotMatch) if (re(p).test(text)) failures.push(`must not match /${p}/`);
  return failures;
}

const results = [];
const record = (r) => {
  results.push(r);
  console.log(`${r.passed ? "PASS" : "FAIL"}  ${r.id}${r.failures.length ? "  — " + r.failures.join("; ") : ""}`);
};

console.log(`Running evals against ${BASE}\n`);

for (const [i, c] of cases.ask.entries()) {
  if (i) await sleep(ASK_GAP_MS);
  const r = await post("/api/ask", { messages: [{ role: "user", content: c.question }] });
  const failures = r.status === 200 ? check(r.text, c) : [`HTTP ${r.status}`];
  record({ id: c.id, kind: "ask", category: c.category, input: c.question, output: r.text.trim().slice(0, 600), passed: !failures.length, failures, ms: r.ms });
}

for (const [i, c] of cases.fit.entries()) {
  await sleep(i ? FIT_GAP_MS : 2000);
  const r = await post("/api/fit", { jobDescription: c.jobDescription });
  const failures = [];
  let summary = r.text.slice(0, 300);
  if (r.status !== 200) failures.push(`HTTP ${r.status}`);
  else {
    const fit = JSON.parse(r.text);
    summary = `${fit.fit}: ${fit.summary}`;
    if (!c.fitIn.includes(fit.fit)) failures.push(`fit was "${fit.fit}", expected ${c.fitIn.join(" or ")}`);
    if (c.strongMustMatch) failures.push(...check(fit.strong.map((s) => s.requirement + " " + s.evidence).join(" "), { mustMatch: c.strongMustMatch }));
    if (c.gapsMustMatch) failures.push(...check(fit.gaps.map((g) => g.requirement + " " + g.note).join(" "), { mustMatch: c.gapsMustMatch }));
  }
  record({ id: c.id, kind: "fit", category: c.category, input: c.label, output: summary.slice(0, 600), passed: !failures.length, failures, ms: r.ms });
}

const mcpHeaders = { Accept: "application/json, text/event-stream", "MCP-Protocol-Version": "2025-06-18" };
for (const [i, c] of cases.mcp.entries()) {
  const r = await post("/api/mcp", { jsonrpc: "2.0", id: i + 1, method: "tools/call", params: { name: c.tool, arguments: c.arguments } }, mcpHeaders);
  const failures = [];
  let output = "";
  try {
    const data = JSON.parse(r.text.split("\n").find((l) => l.startsWith("data: ")).slice(6));
    output = data.result.content[0].text;
    if (c.expect) for (const [k, v] of Object.entries(c.expect)) if (JSON.parse(output)[k] !== v) failures.push(`${k} should be ${v}`);
    if (c.expectText && !re(c.expectText).test(output)) failures.push(`expected to match /${c.expectText}/`);
  } catch {
    failures.push(`unexpected response (HTTP ${r.status})`);
  }
  record({ id: c.id, kind: "mcp", category: c.category, input: `${c.tool}(${JSON.stringify(c.arguments)})`, output: output.slice(0, 300), passed: !failures.length, failures, ms: r.ms });
}

const passed = results.filter((r) => r.passed).length;
const out = {
  runAt: new Date().toISOString(),
  target: BASE.includes("localhost") ? "local" : BASE,
  model: process.env.GEMINI_MODEL || "gemini-3.5-flash",
  passed,
  total: results.length,
  cases: results,
};
fs.mkdirSync(path.join(root, "lib", "evals"), { recursive: true });
fs.writeFileSync(path.join(root, "lib", "evals", "results.json"), JSON.stringify(out, null, 2) + "\n");
console.log(`\n${passed}/${results.length} passed. Wrote lib/evals/results.json`);
process.exitCode = passed === results.length ? 0 : 1;
