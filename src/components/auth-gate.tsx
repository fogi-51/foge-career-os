"use client";

import { FormEvent, ReactNode, useEffect, useState } from "react";
import { ArrowRight, LockKeyhole, Mail, Sparkles } from "lucide-react";

type AuthUser = { id: string; email?: string };

export default function AuthGate({ children }: { children: ReactNode }) {
  const [checking, setChecking] = useState(true);
  const [cloudReady, setCloudReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let alive = true;
    fetch("/api/auth", { cache: "no-store" })
      .then(async response => {
        const data = await response.json();
        if (!alive) return;
        if (response.status !== 503) setCloudReady(true);
        if (data.authenticated && data.user) setUser(data.user);
      })
      .catch(() => undefined)
      .finally(() => { if (alive) setChecking(false); });
    return () => { alive = false; };
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: mode, email, password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Authentication failed.");
      if (data.authenticated) {
        const session = await fetch("/api/auth", { cache: "no-store" }).then(r => r.json());
        setUser(session.user || data.user);
      } else {
        setMessage(data.message || "Check your email to continue.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Authentication failed.");
    } finally { setBusy(false); }
  };

  const signOut = async () => {
    await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "signout" }) });
    setUser(null);
  };

  if (checking) return <div className="grid min-h-screen place-items-center bg-[#f5f7f4] text-sm text-[#718078]">Loading your career workspace…</div>;

  if (!cloudReady) return <>{children}<div className="fixed bottom-4 right-4 z-30 rounded-xl border border-[#eadfc7] bg-[#fffaf0] px-4 py-3 text-xs text-[#775b2e] shadow-lg">Local mode · Connect Supabase to enable secure accounts and cloud sync.</div></>;

  if (!user) return (
    <main className="grid min-h-screen place-items-center bg-[#f5f7f4] px-5 py-12">
      <section className="w-full max-w-md rounded-[28px] border border-[#e5ebe6] bg-white p-8 shadow-[0_20px_70px_rgba(24,48,36,.09)]">
        <div className="mb-8 flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#1f6b50] text-white"><Sparkles size={20}/></div><div><b className="text-lg">FOGE <span className="text-[#1f6b50]">Career OS</span></b><p className="text-[10px] uppercase tracking-[.18em] text-[#91a097]">Your career, in control</p></div></div>
        <h1 className="text-2xl font-bold tracking-tight text-[#17251e]">{mode === "signin" ? "Welcome back" : "Create your workspace"}</h1>
        <p className="mt-2 text-sm leading-6 text-[#718078]">{mode === "signin" ? "Sign in to access your career profile, applications and saved documents." : "Create a private account to keep your career workspace synced across devices."}</p>
        <form onSubmit={submit} className="mt-7 space-y-4">
          <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#53645a]">Email address</span><span className="relative block"><Mail size={15} className="absolute left-3 top-3.5 text-[#93a097]"/><input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-[#dfe7e1] py-3 pl-9 pr-3 text-sm outline-none focus:border-[#6c9b7d] focus:ring-2 focus:ring-[#e2f0e6]"/></span></label>
          <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#53645a]">Password</span><span className="relative block"><LockKeyhole size={15} className="absolute left-3 top-3.5 text-[#93a097]"/><input type="password" required minLength={10} maxLength={128} autoComplete={mode === "signin" ? "current-password" : "new-password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 10 characters" className="w-full rounded-xl border border-[#dfe7e1] py-3 pl-9 pr-3 text-sm outline-none focus:border-[#6c9b7d] focus:ring-2 focus:ring-[#e2f0e6]"/></span></label>
          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</p>}
          {message && <p role="status" className="rounded-xl border border-[#dcebe0] bg-[#f0f7f2] p-3 text-xs text-[#32664a]">{message}</p>}
          <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1f6b50] px-4 py-3 text-sm font-bold text-white hover:bg-[#18583f] disabled:opacity-50">{busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"} <ArrowRight size={15}/></button>
        </form>
        <p className="mt-6 text-center text-sm text-[#718078]">{mode === "signin" ? "New to FOGE Career OS?" : "Already have an account?"} <button className="font-bold text-[#216b4c] underline underline-offset-4" onClick={()=>{setMode(mode === "signin" ? "signup" : "signin");setError("");setMessage("");}}>{mode === "signin" ? "Create an account" : "Sign in"}</button></p>
        <p className="mt-6 text-center text-[11px] leading-5 text-[#9aa59e]">Your account is secured by Supabase Authentication. Never share your password or API keys.</p>
      </section>
    </main>
  );

  return <><div className="fixed right-4 top-3 z-50 flex items-center gap-2 rounded-full border border-[#e5ebe6] bg-white/95 px-3 py-2 text-[11px] text-[#718078] shadow-sm backdrop-blur"><span className="h-2 w-2 rounded-full bg-[#31935d]"/> {user.email || "Signed in"} <button onClick={signOut} className="ml-1 font-bold text-[#216b4c]">Sign out</button></div>{children}</>;
}
