import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "FocusFlow — Calm Focus & Productivity",
  description:
    "A distraction-free workspace for focus timers, task management, and deep work streak tracking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0c0f16] dark:text-slate-100">
        <Navbar />
        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          {children}
        </main>
      </body>
    </html>
  );
}
