import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import { SkinProvider } from "@/contexts/SkinContext";
import Navbar from "@/components/ui/Navbar";


export const metadata: Metadata = {
  title: "MindSweeper Pro — Probability Thinking Game",
  description: "Master probability thinking through Minesweeper. AI Coach, Daily Challenges, multiplayer, skins, and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen font-sans" style={{ background: 'var(--bg)', color: 'var(--fg)' }}>
        <ThemeProvider>
          <SkinProvider>
            <Navbar />
            <main className="max-w-4xl mx-auto px-4 py-6">
              {children}
            </main>
          </SkinProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
