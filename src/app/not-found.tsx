import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f5f7f4] px-5 py-12">
      <section className="w-full max-w-md rounded-[24px] border border-[#e5ebe6] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#eaf3ed] text-[#216b4c]"><SearchX size={22}/></div>
        <p className="mt-5 text-xs font-bold uppercase tracking-[.18em] text-[#216b4c]">404 · Page not found</p>
        <h1 className="mt-2 text-2xl font-bold text-[#17251e]">This page does not exist</h1>
        <p className="mt-2 text-sm leading-6 text-[#718078]">The link may be outdated, or the page may have moved.</p>
        <Link href="/" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1f6b50] px-4 py-3 text-sm font-bold text-white"><ArrowLeft size={14}/> Back to workspace</Link>
      </section>
    </main>
  );
}
