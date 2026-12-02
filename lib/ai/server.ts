import "server-only";
import { ApiError, GoogleGenAI, ThinkingLevel, type GenerateContentConfig } from "@google/genai";

// Configurable so the model can change without a code change. If the main model is overloaded or retired,
// requests fall back to a lighter model instead of failing (Gemini returns 503 under high demand).
export const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";
const FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite";
export const MODELS = [...new Set([MODEL, FALLBACK_MODEL])];

export function shouldFallBack(err: unknown) {
  return err instanceof ApiError && [404, 429, 500, 503].includes(err.status);
}

let client: GoogleGenAI | null = null;

export function aiEnabled() {
  return Boolean(process.env.GEMINI_API_KEY);
}

export function getClient() {
  client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

// Short, factual answers don't need deep reasoning. thinkingLevel only exists on Gemini 3 models,
// so it is left out for older ones rather than sending a field they reject.
export function baseConfig(model: string, system: string, maxOutputTokens: number): GenerateContentConfig {
  return {
    systemInstruction: system,
    maxOutputTokens,
    ...(/^gemini-[3-9]/.test(model) ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
  };
}

export function describeError(err: unknown) {
  return err instanceof ApiError ? `${err.status} ${err.message}` : err;
}

// Best-effort per-IP limiter. On serverless each instance has its own memory, so this stops casual abuse,
// not a determined attacker: the real ceiling is the quota / budget set on the Google AI Studio project.
const hits = new Map<string, number[]>();

// `bucket` keeps endpoints separate, so asking a few questions never uses up a visitor's job-fit allowance.
export function rateLimited(req: Request, bucket: string, limit: number, windowMs = 60_000) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) return true;
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5_000) hits.clear();
  return false;
}

export function jsonError(status: number, error: string) {
  return Response.json({ error }, { status });
}

export const OFFLINE_MESSAGE = "The AI assistant is offline right now. Email Parth directly instead.";
