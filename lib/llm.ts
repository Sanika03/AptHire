import type { z } from "zod";
import { BASE_SYSTEM } from "./prompts/base";
import { ApiError } from "./errors";

/** Strip accidental ```json fences some models add. */
function clean(text: string) {
  return text.replace(/^\s*```(?:json)?\s*/i, "").replace(/```\s*$/i, "").trim();
}

async function gemini(userPrompt: string): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new ApiError(500, "GEMINI_API_KEY is not set");
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: BASE_SYSTEM }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.4, maxOutputTokens: 8192 },
    }),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("");
  if (!text) throw new Error("Gemini returned an empty response");
  return text;
}

async function groq(userPrompt: string): Promise<string> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new ApiError(500, "GROQ_API_KEY is not set");
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: BASE_SYSTEM },
        { role: "user", content: userPrompt },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Groq ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("Groq returned an empty response");
  return text;
}

/** Calls the configured LLM, parses JSON, validates against the schema, retries on failure. */
export async function callLLM<S extends z.ZodType>(userPrompt: string, schema: S, retries = 2): Promise<z.infer<S>> {
  const provider = (process.env.LLM_PROVIDER || "gemini").toLowerCase();
  let lastErr: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      const raw = provider === "groq" ? await groq(userPrompt) : await gemini(userPrompt);
      return schema.parse(JSON.parse(clean(raw)));
    } catch (e) {
      lastErr = e;
      if (e instanceof ApiError) throw e; // config problems won't fix themselves
      await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
    }
  }
  const msg = lastErr instanceof Error ? lastErr.message : String(lastErr);
  throw new ApiError(502, `AI request failed: ${msg.slice(0, 300)}`);
}
