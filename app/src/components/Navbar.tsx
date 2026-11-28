"use client";
import Link from "next/link";
import { usePhantom } from "@/hooks/usePhantom";
import { short } from "@/lib/phantom";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "next-themes";
import { ProofBlinkLogo } from "./SolanaLogo";
import { Wallet, Moon, Sun, Globe } from "lucide-react";
import { useEffect, useState } from "react";

export function Navbar() {
  const { address, balance, connecting, connect, disconnect } = usePhantom();
  const { lang, setLang, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <header className="border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50 transition-colors">
      <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <ProofBlinkLogo className="w-8 h-8 group-hover:scale-110 transition-transform" />
          <span className="text-xl font-bold tracking-tight">ProofBlink</span>
        </Link>
        
        <div className="flex items-center gap-4">
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium mr-4">
            <Link href="/explore" className="text-neutral-500 hover:text-foreground transition-colors">{t("nav_explore")}</Link>
            <Link href="/create" className="text-[#9945FF] hover:text-[#b47aff] transition-colors">{t("nav_create")}</Link>
          </nav>

          <button
            onClick={() => setLang(lang === "tr" ? "en" : "tr")}
            className="p-2 rounded-full hover:bg-neutral-200 dark:hover:bg-white/10 transition-colors text-neutral-500 hover:text-foreground flex items-center gap-1 text-sm font-bold"
          >
            <Globe className="w-5 h-5" /> {lang.toUpperCase()}
          </button>

          {mounted && (
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2 rounded-full hover:bg-neutral-200 dark:hover:bg-white/10 transition-colors text-neutral-500 hover:text-foreground"
            >
              {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          )}

          {address ? (
            <div className="flex items-center gap-3 pl-4 border-l border-border">
              <div className="hidden lg:flex flex-col items-end mr-1">
                <span className="text-[10px] text-neutral-500 uppercase tracking-wider">{t("nav_devnet")}</span>
                <span className="text-xs font-mono-crypto text-[#14F195]">{balance?.toFixed(4) ?? "0.0000"} SOL</span>
              </div>
              <button onClick={disconnect} className="flex items-center gap-2 rounded-full border border-[#9945FF]/30 bg-[#9945FF]/10 px-4 py-2 text-sm font-medium hover:bg-[#9945FF]/20 transition-all">
                <Wallet className="w-4 h-4 text-[#9945FF]" />
                <span className="font-mono-crypto">{short(address)}</span>
              </button>
            </div>
          ) : (
            <button onClick={connect} disabled={connecting} className="flex items-center gap-2 rounded-full bg-foreground text-background px-6 py-2.5 text-sm font-bold hover:opacity-80 transition-all active:scale-95 disabled:opacity-50">
              {connecting ? "..." : t("nav_connect")}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}