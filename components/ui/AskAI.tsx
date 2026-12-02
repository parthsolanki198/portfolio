"use client";

import { useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { FitResult } from "@/lib/ai/fit-schema";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "What does Parth work on day to day?",
  "Has he done any frontend work?",
  "What AI work has he done?",
  "Is he open to remote roles?",
];

const ease = [0.22, 1, 0.36, 1] as const;

function Chat({ email }: { email: string }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    // Keep the last few turns only: enough context for follow-ups, bounded cost.
    const history: Msg[] = [...messages, { role: "user" as const, content: q }].slice(-7);
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);

    const update = (text: string) =>
      setMessages((m) => [...m.slice(0, -1), { role: "assistant", content: text }]);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        update(data.error ?? `Something went wrong. You can email Parth at ${email}.`);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let text = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
        update(text);
        logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
      }
    } catch {
      update(`Couldn't reach the assistant. You can email Parth at ${email}.`);
    } finally {
      setBusy(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    ask(input);
  }

  return (
    <div className="ai-chat">
      <div className="ai-log" ref={logRef} aria-live="polite">
        {messages.length === 0 ? (
          <div className="ai-empty">
            <p>Ask anything about Parth&apos;s experience, skills or availability. Answers come only from his profile.</p>
            <div className="ai-chips">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" className="ai-chip" onClick={() => ask(s)}>{s}</button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <motion.div
              key={i}
              className={`ai-msg ai-${m.role}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease }}
            >
              {m.content || <span className="ai-typing" aria-label="Thinking"><i /><i /><i /></span>}
            </motion.div>
          ))
        )}
      </div>
      <form className="ai-form" onSubmit={submit}>
        <label className="sr-only" htmlFor="ai-q">Your question</label>
        <input
          id="ai-q"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. What has he built with Quarkus?"
          maxLength={600}
          autoComplete="off"
        />
        <button type="submit" className="btn btn-primary" disabled={busy || !input.trim()}>
          {busy ? "…" : "Ask"}
        </button>
      </form>
    </div>
  );
}

const FIT_LABEL: Record<FitResult["fit"], string> = {
  strong: "Strong fit",
  good: "Good fit",
  partial: "Partial fit",
  low: "Low fit",
};

function Fit({ email }: { email: string }) {
  const [jd, setJd] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<FitResult | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/fit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription: jd }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) setError(data.error ?? `Something went wrong. You can email Parth at ${email}.`);
      else setResult(data as FitResult);
    } catch {
      setError(`Couldn't reach the assistant. You can email Parth at ${email}.`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ai-fit">
      <form onSubmit={submit}>
        <label className="sr-only" htmlFor="ai-jd">Job description</label>
        <textarea
          id="ai-jd"
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          placeholder="Paste a job description here. You'll get matches with evidence from Parth's profile, partial matches, and honest gaps."
          rows={7}
          maxLength={8000}
        />
        <div className="ai-fit-bar">
          <span className="ai-count">{jd.length.toLocaleString()} / 8,000</span>
          <button type="submit" className="btn btn-primary" disabled={busy || jd.trim().length < 80}>
            {busy ? "Analysing…" : "Check fit"}
          </button>
        </div>
      </form>

      {error && <p className="ai-error" role="alert">{error}</p>}

      <AnimatePresence>
        {result && (
          <motion.div
            className="ai-result"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease }}
          >
            <div className="ai-verdict">
              <span className={`fit-badge fit-${result.fit}`}>{FIT_LABEL[result.fit]}</span>
              <p>{result.summary}</p>
            </div>
            <div className="ai-groups">
              <section>
                <h4>Matches</h4>
                <ul>{result.strong.map((s) => <li key={s.requirement}><b>{s.requirement}</b><span>{s.evidence}</span></li>)}</ul>
              </section>
              {result.partial.length > 0 && (
                <section>
                  <h4>Partial</h4>
                  <ul>{result.partial.map((s) => <li key={s.requirement}><b>{s.requirement}</b><span>{s.detail}</span></li>)}</ul>
                </section>
              )}
              {result.gaps.length > 0 && (
                <section>
                  <h4>Gaps</h4>
                  <ul>{result.gaps.map((s) => <li key={s.requirement}><b>{s.requirement}</b><span>{s.note}</span></li>)}</ul>
                </section>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AskAI({ email }: { email: string }) {
  const [tab, setTab] = useState<"ask" | "fit">("ask");

  return (
    <div className="ai">
      <div className="ai-tabs" role="tablist" aria-label="AI tools">
        {(["ask", "fit"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            className="ai-tab"
            onClick={() => setTab(t)}
          >
            {tab === t && <motion.span layoutId="ai-tab-pill" className="ai-tab-pill" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
            <span>{t === "ask" ? "Ask about Parth" : "Check job fit"}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel">{tab === "ask" ? <Chat email={email} /> : <Fit email={email} />}</div>
      <p className="ai-note">
        Powered by Gemini, answering only from the profile on this page. AI can still make mistakes, so confirm details with Parth.{" "}
        <a href="/how-it-works" className="ai-note-link">How it works and how it&apos;s tested →</a>
      </p>
    </div>
  );
}
