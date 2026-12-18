import type { Metadata } from "next";
import "./globals.css";
import AuthGate from "@/components/auth-gate";
export const metadata: Metadata = {
  title: "FOGE Career OS | Your career, in control",
  description: "One calm workspace to build your resume, match opportunities, track applications, and prepare for your next move."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><AuthGate>{children}</AuthGate></body></html>;
}