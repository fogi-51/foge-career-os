import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "FOGE Career OS | Your career, in control",
  description: "One calm workspace to build your resume, match opportunities, track applications, and prepare for your next move."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}