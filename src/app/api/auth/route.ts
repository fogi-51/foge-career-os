import { cookies } from "next/headers";

export const runtime = "nodejs";
const ACCESS_COOKIE = "foge_access_token";
const REFRESH_COOKIE = "foge_refresh_token";
const isProduction = process.env.NODE_ENV === "production";

function config() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Cloud accounts are not configured. Add the Supabase URL and anon key in Vercel.");
  return { url, key };
}

function cookieOptions(maxAge: number) {
  return { httpOnly: true, secure: isProduction, sameSite: "lax" as const, path: "/", maxAge };
}

async function saveSession(accessToken: string, refreshToken: string, expiresIn = 3600) {
  const jar = await cookies();
  jar.set(ACCESS_COOKIE, accessToken, cookieOptions(Math.max(60, expiresIn)));
  jar.set(REFRESH_COOKIE, refreshToken, cookieOptions(60 * 60 * 24 * 30));
}

async function clearSession() {
  const jar = await cookies();
  jar.set(ACCESS_COOKIE, "", cookieOptions(0));
  jar.set(REFRESH_COOKIE, "", cookieOptions(0));
}

export async function GET() {
  try {
    const { url, key } = config();
    const jar = await cookies();
    let access = jar.get(ACCESS_COOKIE)?.value;
    const refresh = jar.get(REFRESH_COOKIE)?.value;
    if (!access) return Response.json({ authenticated: false });

    let response = await fetch(url + "/auth/v1/user", {
      headers: { apikey: key, Authorization: "Bearer " + access },
      cache: "no-store"
    });

    if (!response.ok && refresh) {
      const renewed = await fetch(url + "/auth/v1/token?grant_type=refresh_token", {
        method: "POST",
        headers: { apikey: key, "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refresh }),
        cache: "no-store"
      });
      if (renewed.ok) {
        const session = await renewed.json() as { access_token: string; refresh_token: string; expires_in?: number };
        access = session.access_token;
        await saveSession(session.access_token, session.refresh_token, session.expires_in);
        response = await fetch(url + "/auth/v1/user", {
          headers: { apikey: key, Authorization: "Bearer " + access },
          cache: "no-store"
        });
      }
    }

    if (!response.ok) {
      await clearSession();
      return Response.json({ authenticated: false });
    }
    const user = await response.json();
    return Response.json({ authenticated: true, user: { id: user.id, email: user.email } });
  } catch (error) {
    return Response.json({ authenticated: false, error: error instanceof Error ? error.message : "Authentication service unavailable." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const { url, key } = config();
    const body = await request.json() as { action?: string; email?: string; password?: string; access_token?: string; refresh_token?: string; expires_in?: number };
    const action = body.action;
    if (action === "setSession") {
      const accessToken = typeof body.access_token === "string" ? body.access_token : "";
      const refreshToken = typeof body.refresh_token === "string" ? body.refresh_token : "";
      if (!accessToken || !refreshToken) return Response.json({ error: "The verification session is incomplete. Request a new verification email." }, { status: 400 });
      const verified = await fetch(url + "/auth/v1/user", {
        headers: { apikey: key, Authorization: "Bearer " + accessToken },
        cache: "no-store"
      });
      if (!verified.ok) return Response.json({ error: "Email verification could not be completed. The link may have expired; request a new one." }, { status: 401 });
      await saveSession(accessToken, refreshToken, typeof body.expires_in === "number" ? body.expires_in : 3600);
      return Response.json({ success: true, authenticated: true });
    }
    if (action === "signout") {
      const jar = await cookies();
      const access = jar.get(ACCESS_COOKIE)?.value;
      if (access) {
        await fetch(url + "/auth/v1/logout", {
          method: "POST",
          headers: { apikey: key, Authorization: "Bearer " + access },
          cache: "no-store"
        }).catch(() => undefined);
      }
      await clearSession();
      return Response.json({ success: true });
    }

    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!/^\S+@\S+\.\S+$/.test(email)) return Response.json({ error: "Enter a valid email address." }, { status: 400 });
    if (password.length < 10 || password.length > 128) return Response.json({ error: "Password must be 10 to 128 characters." }, { status: 400 });
    if (action !== "signin" && action !== "signup") return Response.json({ error: "Unsupported authentication action." }, { status: 400 });

    const redirectTo = new URL("/auth/callback", request.url).toString();
    const endpoint = action === "signup"
      ? "/auth/v1/signup?redirect_to=" + encodeURIComponent(redirectTo)
      : "/auth/v1/token?grant_type=password";
    const upstream = await fetch(url + endpoint, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000)
    });
    const data = await upstream.json() as {
      access_token?: string; refresh_token?: string; expires_in?: number;
      user?: { id: string; email?: string }; msg?: string; message?: string; error_description?: string;
    };

    if (!upstream.ok) {
      const message = data.msg || data.message || data.error_description || "Unable to authenticate. Check your credentials and email verification.";
      return Response.json({ error: message }, { status: upstream.status === 429 ? 429 : 400 });
    }

    if (data.access_token && data.refresh_token) {
      await saveSession(data.access_token, data.refresh_token, data.expires_in);
      return Response.json({ success: true, authenticated: true, user: data.user ? { id: data.user.id, email: data.user.email } : null });
    }
    return Response.json({ success: true, authenticated: false, message: "Check your email to confirm your account, then sign in." });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Authentication service unavailable." }, { status: 503 });
  }
}
