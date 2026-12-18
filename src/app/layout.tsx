import type { Metadata } from "next";
import "./globals.css";
import AuthGate from "@/components/auth-gate";
export const metadata: Metadata = {
  title: "FOGE Career OS | Your career, in control",
  description: "One calm workspace to build your resume, match opportunities, track applications, and prepare for your next move."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><AuthGate>{children}<a href="/workspace-tools" className="fixed bottom-4 right-4 z-40 rounded-full border border-[#dce8df] bg-white px-4 py-3 text-xs font-bold text-[#216b4c] shadow-lg hover:bg-[#f0f7f2]">Workspace Tools ↗</a></AuthGate></body></html>;
}