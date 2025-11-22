import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Agentic Instagram Manager",
  description: "Autonomous AI agent that plans, publishes, and optimizes your Instagram presence."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="bg-[#050616]">
      <body className={`${inter.variable} antialiased`}>{children}</body>
    </html>
  );
}
