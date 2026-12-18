"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [message, setMessage] = useState("Confirming your email and securing your session…");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const complete = async () => {
      const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const accessToken = params.get("access_token");
      const refreshToken = params.get("refresh_token");
      const expiresIn = Number(params.get("expires_in") || 3600);
      const errorDescription = params.get("error_description") || params.get("error");

      // Remove tokens from the visible URL/history immediately after reading them.
      window.history.replaceState(null, "", window.location.pathname + window.location.search);

      if (errorDescription) throw new Error(decodeURIComponent(errorDescription.replace(/\\+/g, " ")));
      if (!accessToken || !refreshToken) {
        throw new Error("This verification link is incomplete or expired. Request a new verification email.");
      }

      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "setSession",
          access_token: accessToken,
          refresh_token: refreshToken,
          expires_in: Number.isFinite(expiresIn) ? expiresIn : 3600
        }),
        cache: "no-store"
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Email verification could not be completed.");

      if (active) {
        setMessage("Email verified successfully. Opening your career workspace…");
        window.setTimeout(() => router.replace("/"), 500);
      }
    };

    complete().catch(error => {
      if (!active) return;
      setFailed(true);
      setMessage(error instanceof Error ? error.message : "Email verification failed. Request a new verification email.");
    });
    return () => { active = false; };
  }, [router]);

  return (
    <main className="grid min-h-screen place-items-center bg-[#f5f7f4] px-5">
      <section className="w-full max-w-md rounded-3xl border border-[#e5ebe6] bg-white p-8 text-center shadow-[0_20px_70px_rgba(24,48,36,.08)]">
        <div className="mx-auto mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-[#eaf4ed] text-xl text-[#216b4c]">
          {failed ? "!" : "✓"}
        </div>
        <h1 className="text-xl font-bold text-[#17251e]">{failed ? "Verification link issue" : "Verifying your email"}</h1>
        <p role={failed ? "alert" : "status"} className="mt-3 text-sm leading-6 text-[#718078]">{message}</p>
        {failed && <Link href="/" className="mt-6 inline-flex rounded-xl bg-[#1f6b50] px-5 py-3 text-sm font-bold text-white">Back to sign in</Link>}
      </section>
    </main>
  );
}
