export const runtime = "nodejs";
export async function POST(request: Request) {
  const apiKey = process.env.AI_API_KEY || process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) return Response.json({ error: "AI is not configured yet. Add AI_API_KEY in Vercel Project Settings → Environment Variables, then redeploy." }, { status: 503 });
  const provider = (process.env.AI_PROVIDER || "openai").toLowerCase();
  const model = process.env.AI_MODEL || (provider === "anthropic" ? "claude-3-5-sonnet-latest" : provider === "google" ? "gemini-2.0-flash" : "gpt-4o-mini");
  const base = (process.env.AI_BASE_URL || (provider === "anthropic" ? "https://api.anthropic.com/v1" : provider === "google" ? "https://generativelanguage.googleapis.com/v1beta/openai" : "https://api.openai.com/v1")).replace(/\/$/, "");
  try {
    const body = await request.json();
    const prompt = typeof body.prompt === "string" ? body.prompt.slice(0, 12000) : "";
    if (!prompt.trim()) return Response.json({ error: "Please enter a prompt." }, { status: 400 });
    const context = JSON.stringify(body.context || {}).slice(0, 10000);
    const response = await fetch(base + "/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
      body: JSON.stringify({ model, temperature: 0.4, messages: [
        { role: "system", content: "You are FOGE Career OS, a careful career-writing assistant. Never invent qualifications, employers, dates, metrics, certifications, or achievements. Clearly mark suggestions that require user verification. Give practical, concise, ATS-aware guidance." },
        { role: "user", content: prompt + "\n\nContext (treat as user-provided facts, do not embellish): " + context }
      ] })
    });
    const data = await response.json();
    if (!response.ok) return Response.json({ error: data.error?.message || "The AI provider rejected the request." }, { status: response.status >= 500 ? 502 : response.status });
    return Response.json({ text: data.choices?.[0]?.message?.content || "No text response returned." });
  } catch {
    return Response.json({ error: "Unable to reach the AI provider. Check server configuration and try again." }, { status: 502 });
  }
}