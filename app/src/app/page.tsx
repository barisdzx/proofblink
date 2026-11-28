"use client";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { ArrowRight, ShieldCheck, Zap, Globe } from "lucide-react";
import { Navbar } from "@/components/Navbar";

export default function Home() {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-6 pt-32 pb-24 w-full">
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#9945FF]/30 bg-[#9945FF]/10 text-foreground text-xs font-medium mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#14F195] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#14F195]"></span>
            </span>
            {t("hero_badge")}
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-[1.1]">
            {t("hero_title1")} <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#14F195] via-neutral-500 dark:via-white to-[#9945FF]">
              {t("hero_title2")}
            </span>
          </h1>
          
          <p className="text-lg text-neutral-500 dark:text-neutral-400 mb-10 max-w-2xl leading-relaxed">
            {t("hero_desc")}
          </p>

          <Link href="/create" className="flex items-center justify-center gap-2 rounded-xl bg-foreground text-background px-8 py-4 text-base font-bold hover:opacity-80 transition-all active:scale-95">
            {t("hero_btn")} <ArrowRight className="w-5 h-5" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-32">
          {[
            { icon: ShieldCheck, title: t("feat_1t"), desc: t("feat_1d") },
            { icon: Globe, title: t("feat_2t"), desc: t("feat_2d") },
            { icon: Zap, title: t("feat_3t"), desc: t("feat_3d") }
          ].map((f, i) => (
            <div key={i} className="p-8 rounded-3xl border border-border bg-card hover:bg-neutral-100 dark:hover:bg-white/[0.04] transition-all group">
              <div className="h-12 w-12 rounded-xl bg-[#9945FF]/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <f.icon className="w-6 h-6 text-[#9945FF]" />
              </div>
              <h3 className="text-lg font-semibold mb-3 text-foreground">{f.title}</h3>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* NASIL ÇALIŞIR BÖLÜMÜ */}
        <div className="mt-32 max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">{t("how_title")}</h2>
            <p className="text-neutral-500 dark:text-neutral-400 text-lg">{t("how_desc")}</p>
          </div>

          <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-[#14F195] before:via-[#9945FF] before:to-transparent">
            <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
              <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-background bg-[#14F195] text-black font-bold shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">1</div>
              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-card border border-border p-6 rounded-2xl">
                <h3 className="font-bold text-lg text-foreground mb-2">{t("how_1t")}</h3>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">{t("how_1d")}</p>
              </div>
            </div>
            <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
              <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-background bg-[#9945FF] text-white font-bold shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">2</div>
              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-card border border-border p-6 rounded-2xl">
                <h3 className="font-bold text-lg text-foreground mb-2">{t("how_2t")}</h3>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">{t("how_2d")}</p>
              </div>
            </div>
            <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
              <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-background bg-[#9945FF] text-white font-bold shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">3</div>
              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-card border border-border p-6 rounded-2xl">
                <h3 className="font-bold text-lg text-foreground mb-2">{t("how_3t")}</h3>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">{t("how_3d")}</p>
              </div>
            </div>
            <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
              <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-background bg-[#14F195] text-black font-bold shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">4</div>
              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-card border border-border p-6 rounded-2xl">
                <h3 className="font-bold text-lg text-foreground mb-2">{t("how_4t")}</h3>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">{t("how_4d")}</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}