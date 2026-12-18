export const runtime = "nodejs";

type ProviderResponse = { error?: { message?: string }; choices?: Array<{ message?: { content?: string } }>; content?: Array<{ type?: string; text?: string }> };

export async function POST(request: Request) {
  const provider = (process.env.AI_PROVIDER || "openai").toLowerCase();
  const apiKey = process.env.AI_API_KEY || process.env.OPENAI_API_KEY || (provider === "anthropic" ? process.env.ANTHROPIC_API_KEY : undefined) || (provider === "google" ? process.env.GOOGLE_GENERATIVE_AI_API_KEY : undefined);
  if (!apiKey) {
    return Response.json({ error: "AI is not configured. Add the provider key as a Vercel Environment Variable, then redeploy." }, { status: 503 });
  }

  try {
    const body = await request.json();
    const prompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 12000) : "";
    if (!prompt) return Response.json({ error: "Please enter a prompt." }, { status: 400 });
    const context = JSON.stringify(body.context || {}).slice(0, 10000);
    const system = "You are FOGE Career OS, a careful career-writing assistant. Never invent qualifications, employers, dates, metrics, certifications, or achievements. Clearly mark suggestions that require user verification. Give practical, concise, ATS-aware guidance.";
    const user = prompt + "\n\nContext (treat as user-provided facts, do not embellish): " + context;

    let endpoint: string;
    let headers: Record<string, string>;
    let payload: Record<string, unknown>;

    if (provider === "anthropic") {
      endpoint = (process.env.AI_BASE_URL || "https://api.anthropic.com").replace(/\\/$/, "") + "/v1/messages";
      headers = { "Content-Type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" };
      payload = {
        model: process.env.AI_MODEL || "claude-3-5-haiku-latest",
        max_tokens: 1800,
        temperature: 0.4,
        system,
        messages: [{ role: "user", content: user }]
      };
    } else {
      const base = (process.env.AI_BASE_URL || (provider === "google" ? "https://generativelanguage.googleapis.com/v1beta/openai" : "https://api.openai.com/v1")).replace(/\\/$/, "");
      endpoint = base + "/chat/completions";
      headers = { "Content-Type": "application/json", Authorization: "Bearer " + apiKey };
      payload = {
        model: process.env.AI_MODEL || (provider === "google" ? "gemini-2.0-flash" : "gpt-4o-mini"),
        temperature: 0.4,
        messages: [{ role: "system", content: system }, { role: "user", content: user }]
      };
    }

    const upstream = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(45000)
    });
    const data = await upstream.json() as ProviderResponse;
    if (!upstream.ok) {
      const message = data.error?.message || "The AI provider rejected the request.";
      return Response.json({ error: message }, { status: upstream.status === 429 ? 429 : 502 });
    }
    const text = provider === "anthropic"
      ? data.content?.filter(part => part.type === "text").map(part => part.text || "").join("\n").trim()
      : data.choices?.[0]?.message?.content;
    if (!text) return Response.json({ error: "The AI provider returned an empty response." }, { status: 502 });
    return Response.json({ text });
  } catch (error) {
    const message = error instanceof Error && error.name === "TimeoutError"
      ? "The AI request timed out. Please try again."
      : "Unable to reach the AI provider. Check server configuration and try again.";
    return Response.json({ error: message }, { status: 502 });
  }
}
