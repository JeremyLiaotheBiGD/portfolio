import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import RippleBackground from "@/components/ripple-background";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Jeremy Liao — Photography",
  description: "Photography portfolio by Jeremy Liao",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)] font-sans">
        <RippleBackground />
        <header className="site-content w-full max-w-5xl mx-auto px-6 py-8 flex items-center justify-between">
          <Link href="/" className="text-lg font-medium tracking-tight hover:opacity-60 transition-opacity">
            Portfolio
          </Link>
          <nav className="flex gap-6 text-sm tracking-wide">
            <Link href="/" className="hover:opacity-60 transition-opacity">
              Projects
            </Link>
            <Link href="/future" className="hover:opacity-60 transition-opacity">
              Future
            </Link>
            <Link href="/about" className="hover:opacity-60 transition-opacity">
              About
            </Link>
          </nav>
        </header>
        <main className="site-content flex-1">{children}</main>
        <footer className="site-content w-full max-w-5xl mx-auto px-6 py-8 text-sm text-zinc-400 text-center">
          &copy; {new Date().getFullYear()}
        </footer>
      </body>
    </html>
  );
}
