"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("FOGE Career OS error:", error); }, [error]);
  return (
    <main className="grid min-h-screen place-items-center bg-[#f5f7f4] px-5 py-12">
      <section className="w-full max-w-lg rounded-[24px] border border-[#e5ebe6] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#fff2e8] text-[#a65a27]"><AlertTriangle size={22}/></div>
        <h1 className="mt-5 text-xl font-bold text-[#17251e]">Something interrupted your workspace</h1>
        <p className="mt-2 text-sm leading-6 text-[#718078]">Your saved browser data has not been intentionally cleared. Reload this section or return later if the problem continues.</p>
        {error.digest && <p className="mt-3 text-[11px] text-[#9aa59e]">Reference: {error.digest}</p>}
        <button onClick={reset} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1f6b50] px-4 py-3 text-sm font-bold text-white"><RefreshCw size={14}/> Try again</button>
      </section>
    </main>
  );
}
