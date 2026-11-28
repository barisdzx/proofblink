"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Connection, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { DEVNET_RPC } from "@/lib/phantom";
import { PROGRAM_ID, decodeBounty, BountyAccount } from "@/lib/program";
import { useLanguage } from "@/contexts/LanguageContext";
import { Navbar } from "@/components/Navbar";
import { Search, Loader2, ArrowRight, ShieldCheck, Clock, CheckCircle2 } from "lucide-react";

export default function ExplorePage() {
  const { t } = useLanguage();
  const [bounties, setBounties] = useState<(BountyAccount & { pda: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "open" | "submitted">("open");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function fetchBounties() {
      try {
        const conn = new Connection(DEVNET_RPC, "confirmed");
        const accounts = await conn.getProgramAccounts(PROGRAM_ID);
        
        const parsed = accounts.map((acc) => {
          const decoded = decodeBounty(Buffer.from(acc.account.data));
          return decoded ? { ...decoded, pda: acc.pubkey.toBase58() } : null;
        }).filter((b): b is BountyAccount & { pda: string } => b !== null)
          .sort((a, b) => Number(b.bountyId - a.bountyId));

        setBounties(parsed);
      } catch (error) { console.error(error); } finally { setLoading(false); }
    }
    fetchBounties();
  }, []);

  const filteredBounties = bounties.filter(b => {
    const matchesFilter = filter === "all" ? true : b.status === filter;
    const matchesSearch = b.rule.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="min-h-screen pb-20">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-bold mb-2 text-foreground">{t("explore_title")}</h1>
            <p className="text-neutral-500 dark:text-neutral-400">{t("explore_desc")}</p>
          </div>
          <div className="flex bg-card rounded-lg p-1 border border-border">
            {(["open", "submitted", "all"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${filter === f ? "bg-[#9945FF] text-white shadow-lg" : "text-neutral-500 hover:text-foreground"}`}>
                {t(`explore_filter_${f.substring(0,3)}`)}
              </button>
            ))}
          </div>
        </div>

        {/* Arama Çubuğu */}
        <div className="relative mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500" />
          <input 
            type="text" 
            placeholder={t("explore_search")} 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-card border border-border rounded-xl py-3 pl-12 pr-4 text-sm outline-none focus:border-[#9945FF]/50 focus:ring-1 focus:ring-[#9945FF]/50 transition-all"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-32"><Loader2 className="w-10 h-10 animate-spin text-[#9945FF]" /></div>
        ) : filteredBounties.length === 0 ? (
          <div className="text-center py-24 bg-card border border-border rounded-3xl">
            <Search className="w-12 h-12 text-neutral-500 mx-auto mb-4" />
            <h3 className="text-xl font-medium mb-2 text-foreground">{t("explore_empty")}</h3>
            <p className="text-neutral-500 dark:text-neutral-400 mb-6">{t("explore_empty_desc")}</p>
            <Link href="/create" className="inline-flex items-center gap-2 bg-foreground text-background px-6 py-2.5 rounded-xl font-bold hover:opacity-80 transition-all">
              {t("nav_create")} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBounties.map((b) => (
              <Link href={`/bounty/${b.pda}`} key={b.pda} className="group relative bg-card border border-border rounded-2xl p-6 hover:border-[#9945FF]/50 transition-all overflow-hidden flex flex-col">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#9945FF]/5 blur-3xl group-hover:bg-[#9945FF]/10 transition-all pointer-events-none" />
                
                <div className="flex justify-between items-start mb-4 relative z-10">
                  <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold tracking-wider border ${
                    b.status === "open" ? "text-[#14F195] border-[#14F195]/20 bg-[#14F195]/10" : 
                    b.status === "submitted" ? "text-amber-500 border-amber-500/20 bg-amber-500/10" : 
                    "text-neutral-500 border-neutral-500/20 bg-neutral-500/10"
                  }`}>
                    {b.status === "open" ? <Clock className="w-3 h-3" /> : b.status === "submitted" ? <ShieldCheck className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                    {t(`b_${b.status.substring(0,3)}`)}
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-bold font-mono-crypto text-transparent bg-clip-text bg-gradient-to-r from-[#14F195] to-[#9945FF]">
                      {(Number(b.amount) / LAMPORTS_PER_SOL).toFixed(3)}
                    </span>
                    <span className="text-sm text-neutral-500 ml-1">SOL</span>
                  </div>
                </div>
                <div className="relative z-10 flex-1">
                  <h3 className="text-sm font-medium text-neutral-500 mb-1">{t("b_rule")}</h3>
                  <p className="text-base text-foreground line-clamp-3 leading-relaxed mb-6">{b.rule}</p>
                </div>
                <div className="pt-4 border-t border-border flex items-center justify-between relative z-10 mt-auto">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-neutral-500 uppercase tracking-wider">{t("b_creator")}</span>
                    <span className="font-mono-crypto text-xs text-neutral-500">{b.creator.toBase58().slice(0, 4)}...{b.creator.toBase58().slice(-4)}</span>
                  </div>
                  <div className="h-8 w-8 rounded-full bg-neutral-200 dark:bg-white/5 flex items-center justify-center group-hover:bg-[#9945FF] group-hover:text-white transition-all text-neutral-500">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}