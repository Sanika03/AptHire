import type { z } from "zod";
import { BASE_SYSTEM } from "./prompts/base";
import { ApiError } from "./errors";

const TIMEOUT_MS = 25_000;

/** Pull the JSON object out of the model output, even if it added fences or extra text. */
function extractJson(text: string) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON found in model output");
  return text.slice(start, end + 1);
}

/** Errors retrying cannot fix (bad key, no credits, wrong model) fail immediately. */
function httpError(status: number, body: string): Error {
  const msg = `OpenRouter ${status}: ${body.slice(0, 300)}`;
  return status === 429 || status >= 500 ? new Error(msg) : new ApiError(502, msg);
}

async function openrouter(userPrompt: string): Promise<string> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new ApiError(500, "OPENROUTER_API_KEY is not set");

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.SITE_URL || "http://localhost:3000",
      "X-OpenRouter-Title": "AptHire",
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini",
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: BASE_SYSTEM },
        { role: "user", content: userPrompt },
      ],
    }),
  });
  if (!res.ok) throw httpError(res.status, await res.text());

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("OpenRouter returned an empty response");
  return text;
}

/** Calls the LLM, parses JSON, validates against the schema, retries once on transient failure. */
export async function callLLM<S extends z.ZodType>(userPrompt: string, schema: S, retries = 1): Promise<z.infer<S>> {
  let lastErr: unknown;
  for (let i = 0; i <= retries; i++) {
    const started = Date.now();
    try {
      const raw = await openrouter(userPrompt);
      const result = schema.parse(JSON.parse(extractJson(raw)));
      console.log(`[llm] ok in ${Date.now() - started}ms`);
      return result;
    } catch (e) {
      lastErr = e;
      const reason = e instanceof Error ? (e.name === "TimeoutError" ? `timed out after ${TIMEOUT_MS}ms` : e.message) : String(e);
      console.error(`[llm] attempt ${i + 1} failed after ${Date.now() - started}ms: ${reason.slice(0, 300)}`);
      if (e instanceof ApiError) throw e; // bad key / credits / config: retrying won't help
      if (i < retries) await new Promise((r) => setTimeout(r, 1000));
    }
  }
  const msg =
    lastErr instanceof Error
      ? lastErr.name === "TimeoutError"
        ? `the AI did not respond within ${TIMEOUT_MS / 1000}s`
        : lastErr.message
      : String(lastErr);
  throw new ApiError(502, `AI request failed: ${msg.slice(0, 300)}`);
}