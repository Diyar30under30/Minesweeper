import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import { SkinProvider } from "@/contexts/SkinContext";
import Navbar from "@/components/ui/Navbar";

const inter = Inter({ subsets: ["latin"] });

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
      <body className={`${inter.className} min-h-screen`} style={{ background: 'var(--bg)', color: 'var(--fg)' }}>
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
