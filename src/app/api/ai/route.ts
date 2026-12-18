export const runtime = "nodejs";

type ProviderResponse = {
  error?: { message?: string };
  choices?: Array<{ message?: { content?: string | Array<{ type?: string; text?: string }> } }>;
  content?: Array<{ type?: string; text?: string }>;
};

const trimSlash = (value: string) => value.replace(/\/+$/, "");
const WINDOW_MS = 60_000;
const MAX_REQUEST_BYTES = 24_000;
const requestBuckets = new Map<string, { count: number; resetAt: number }>();

function allowRequest(key: string) {
  const now = Date.now();
  const current = requestBuckets.get(key);
  if (!current || current.resetAt <= now) {
    requestBuckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    if (requestBuckets.size > 5_000) {
      for (const [bucketKey, value] of requestBuckets) {
        if (value.resetAt <= now) requestBuckets.delete(bucketKey);
      }
    }
    return true;
  }
  if (current.count >= 8) return false;
  current.count += 1;
  return true;
}

function extractText(data: ProviderResponse, provider: string) {
  if (provider === "anthropic") {
    return data.content?.filter(part => part.type === "text").map(part => part.text || "").join("\n").trim();
  }
  const content = data.choices?.[0]?.message?.content;
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content.filter(part => part.type === "text").map(part => part.text || "").join("\n").trim();
  }
  return "";
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return Response.json({ error: "Cross-origin requests are not allowed." }, { status: 403 });
      }
    } catch {
      return Response.json({ error: "Invalid request origin." }, { status: 403 });
    }
  }

  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const clientKey = forwarded || request.headers.get("x-real-ip") || "unknown-client";
  if (!allowRequest(clientKey)) {
    return Response.json({ error: "Too many AI requests. Please wait a minute and try again." }, {
      status: 429,
      headers: { "Retry-After": "60" }
    });
  }

  const provider = (process.env.AI_PROVIDER || "freellmapi").toLowerCase();
  const isFreeLLMAPI = provider === "freellmapi";
  const apiKey = process.env.AI_API_KEY
    || (!isFreeLLMAPI ? process.env.OPENAI_API_KEY : undefined)
    || (provider === "anthropic" ? process.env.ANTHROPIC_API_KEY : undefined)
    || (provider === "google" ? process.env.GOOGLE_GENERATIVE_AI_API_KEY : undefined);

  if (!apiKey) {
    return Response.json({ error: "AI is not configured. Add AI_API_KEY in Vercel Environment Variables, then redeploy." }, { status: 503 });
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_REQUEST_BYTES) {
    return Response.json({ error: "Request is too large. Shorten the prompt or attached context." }, { status: 413 });
  }

  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > MAX_REQUEST_BYTES) {
      return Response.json({ error: "Request is too large. Shorten the prompt or attached context." }, { status: 413 });
    }
    const body = JSON.parse(raw) as { prompt?: unknown; context?: unknown };
    const prompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 8_000) : "";
    if (!prompt) return Response.json({ error: "Please enter a prompt." }, { status: 400 });

    let context = "{}";
    try {
      context = JSON.stringify(body.context || {}).slice(0, 8_000);
    } catch {
      return Response.json({ error: "The supplied context is not valid JSON data." }, { status: 400 });
    }

    const system = "You are FOGE Career OS, a careful career-writing assistant. Never invent qualifications, employers, dates, metrics, certifications, or achievements. Clearly mark suggestions that require user verification. Give practical, concise, ATS-aware guidance.";
    const user = prompt + "\n\nContext (treat as user-provided facts, do not embellish): " + context;

    let endpoint: string;
    let headers: Record<string, string>;
    let payload: Record<string, unknown>;

    if (provider === "anthropic") {
      const base = trimSlash(process.env.AI_BASE_URL || "https://api.anthropic.com");
      endpoint = base.endsWith("/v1") ? base + "/messages" : base + "/v1/messages";
      headers = { "Content-Type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" };
      payload = { model: process.env.AI_MODEL || "claude-3-5-haiku-latest", max_tokens: 1800, temperature: 0.4, system, messages: [{ role: "user", content: user }] };
    } else {
      const defaultBase = isFreeLLMAPI
        ? "https://tech.ovowpp.online/v1"
        : provider === "google"
          ? "https://generativelanguage.googleapis.com/v1beta/openai"
          : "https://api.openai.com/v1";
      const base = trimSlash(process.env.AI_BASE_URL || defaultBase);
      endpoint = base.endsWith("/chat/completions") ? base : base + "/chat/completions";
      headers = { "Content-Type": "application/json", Authorization: "Bearer " + apiKey };
      payload = {
        model: process.env.AI_MODEL || (isFreeLLMAPI ? "auto" : provider === "google" ? "gemini-2.0-flash" : "gpt-4o-mini"),
        temperature: 0.4,
        messages: [{ role: "system", content: system }, { role: "user", content: user }]
      };
    }

    const upstream = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(45_000),
      cache: "no-store"
    });

    const responseBody = await upstream.text();
    let data: ProviderResponse = {};
    try {
      data = responseBody ? JSON.parse(responseBody) as ProviderResponse : {};
    } catch {
      return Response.json({ error: "The AI gateway returned an invalid response. Check the FreeLLMAPI endpoint and protocol." }, { status: 502 });
    }

    if (!upstream.ok) {
      const message = data.error?.message || (upstream.status === 401 || upstream.status === 403
        ? "FreeLLMAPI authentication failed. Check AI_API_KEY in Vercel."
        : upstream.status === 404
          ? "FreeLLMAPI endpoint was not found. AI_BASE_URL must end with /v1."
          : "The AI gateway rejected the request.");
      return Response.json({ error: message }, { status: upstream.status === 429 ? 429 : 502 });
    }

    const text = extractText(data, provider);
    if (!text) return Response.json({ error: "The AI gateway returned an empty response." }, { status: 502 });

    const routedVia = upstream.headers.get("x-routed-via");
    return Response.json({ text, ...(routedVia ? { routedVia } : {}) }, {
      headers: { "Cache-Control": "no-store" }
    });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json({ error: "The request body must be valid JSON." }, { status: 400 });
    }
    const message = error instanceof Error && error.name === "TimeoutError"
      ? "The AI request timed out. Please try again."
      : "Unable to reach FreeLLMAPI. Check that the router is online and try again.";
    return Response.json({ error: message }, { status: 502 });
  }
}
