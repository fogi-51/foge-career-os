import { cookies } from "next/headers";

export const runtime = "nodejs";
const ACCESS_COOKIE = "foge_access_token";
const MAX_SYNC_BYTES = 300_000;

function getConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Cloud sync is not configured. Add the Supabase URL and anon key in Vercel.");
  return { url, key };
}

async function getAccessToken() {
  const jar = await cookies();
  return jar.get(ACCESS_COOKIE)?.value;
}

async function callWorkspaceRpc(name: string, token: string, body?: unknown) {
  const { url, key } = getConfig();
  return fetch(url + "/rest/v1/rpc/" + name, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: "Bearer " + token,
      "Content-Type": "application/json"
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000)
  });
}

export async function GET() {
  try {
    const token = await getAccessToken();
    if (!token) return Response.json({ error: "Sign in to access cloud workspace." }, { status: 401 });
    const upstream = await callWorkspaceRpc("get_career_workspace", token);
    if (!upstream.ok) {
      const detail = await upstream.text();
      return Response.json({ error: upstream.status === 401 ? "Your session expired. Sign in again." : "Unable to load your cloud workspace.", detail: detail.slice(0, 300) }, {
        status: upstream.status === 401 ? 401 : 502
      });
    }
    return Response.json({ workspace: await upstream.json() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Cloud sync unavailable." }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  try {
    const token = await getAccessToken();
    if (!token) return Response.json({ error: "Sign in to sync your workspace." }, { status: 401 });
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > MAX_SYNC_BYTES) {
      return Response.json({ error: "Workspace backup is too large to sync." }, { status: 413 });
    }
    const data = JSON.parse(raw) as Record<string, unknown>;
    const upstream = await callWorkspaceRpc("sync_career_workspace", token, { p_data: data });
    if (!upstream.ok) {
      const detail = await upstream.text();
      return Response.json({ error: "Cloud sync failed. Your local copy is unchanged.", detail: detail.slice(0, 300) }, { status: upstream.status === 401 ? 401 : 502 });
    }
    return Response.json({ success: true, result: await upstream.json() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof SyntaxError) return Response.json({ error: "Workspace data must be valid JSON." }, { status: 400 });
    return Response.json({ error: error instanceof Error ? error.message : "Cloud sync unavailable." }, { status: 503 });
  }
}
