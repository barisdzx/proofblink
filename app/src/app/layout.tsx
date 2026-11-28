import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ProofBlink | Autonomous Web3 Escrow",
  description: "A fully autonomous Solana escrow protocol driven by web proofs and AI, eliminating human arbiters.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased min-h-screen flex flex-col bg-background text-foreground transition-colors`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}