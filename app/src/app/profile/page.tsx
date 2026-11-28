"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Connection, LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import { usePhantom } from "@/hooks/usePhantom";
import { DEVNET_RPC } from "@/lib/phantom";
import { PROGRAM_ID, decodeBounty, BountyAccount } from "@/lib/program";
import { Loader2, Wallet, ArrowRight, Shield, Award } from "lucide-react";

export default function ProfilePage() {
  const { address, connect, provider } = usePhantom();
  const [bounties, setBounties] = useState<(BountyAccount & { pda: string })[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchMyBounties() {
      if (!address) return;
      setLoading(true);
      try {
        const conn = new Connection(DEVNET_RPC, "confirmed");
        const accounts = await conn.getProgramAccounts(PROGRAM_ID);
        
        const parsed = accounts
          .map((acc) => {
            const decoded = decodeBounty(Buffer.from(acc.account.data));
            if (decoded) return { ...decoded, pda: acc.pubkey.toBase58() };
            return null;
          })
          .filter((b): b is BountyAccount & { pda: string } => b !== null)
          .sort((a, b) => Number(b.bountyId - a.bountyId));

        // Sadece benim oluşturduklarım veya benim teslim ettiklerim
        const myBounties = parsed.filter(b => 
          b.creator.toBase58() === address || 
          (b.claimant && b.claimant.toBase58() === address)
        );
        
        setBounties(myBounties);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchMyBounties();
  }, [address]);

  if (!address) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center px-6 text-center">
        <div className="w-20 h-20 bg-[#9945FF]/10 rounded-full flex items-center justify-center mb-6">
          <Wallet className="w-10 h-10 text-[#9945FF]" />
        </div>
        <h1 className="text-3xl font-bold mb-4">Profilinizi Görmek İçin Bağlanın</h1>
        <p className="text-neutral-400 max-w-md mb-8">Açtığınız görevleri ve kazandığınız ödülleri görmek için cüzdanınızı bağlamanız gerekmektedir.</p>
        <button onClick={connect} className="bg-white text-black px-8 py-3 rounded-xl font-bold hover:bg-neutral-200 transition-all">
          Cüzdanı Bağla
        </button>
      </div>
    );
  }

  const created = bounties.filter(b => b.creator.toBase58() === address);
  const earned = bounties.filter(b => b.claimant.toBase58() === address && b.status === "released");

  return (
    <div className="min-h-screen bg-[#06070b] pb-20">
      <div className="max-w-6xl mx-auto px-6 py-12">
        
        {/* İstatistikler */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-gradient-to-br from-white/[0.05] to-transparent border border-white/10 p-6 rounded-2xl">
            <Shield className="w-8 h-8 text-[#14F195] mb-4" />
            <p className="text-neutral-400 text-sm font-medium mb-1">Açtığım Görevler</p>
            <p className="text-3xl font-bold font-mono-crypto">{created.length}</p>
          </div>
          <div className="bg-gradient-to-br from-white/[0.05] to-transparent border border-white/10 p-6 rounded-2xl">
            <Award className="w-8 h-8 text-[#9945FF] mb-4" />
            <p className="text-neutral-400 text-sm font-medium mb-1">Kazandığım Görevler</p>
            <p className="text-3xl font-bold font-mono-crypto">{earned.length}</p>
          </div>
          <div className="bg-gradient-to-br from-white/[0.05] to-transparent border border-white/10 p-6 rounded-2xl">
            <Wallet className="w-8 h-8 text-amber-400 mb-4" />
            <p className="text-neutral-400 text-sm font-medium mb-1">Toplam Kazanç</p>
            <p className="text-3xl font-bold font-mono-crypto text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-200">
              {(earned.reduce((acc, curr) => acc + Number(curr.amount), 0) / LAMPORTS_PER_SOL).toFixed(3)} <span className="text-lg text-neutral-500">SOL</span>
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-[#9945FF]" /></div>
        ) : (
          <div className="space-y-12">
            {/* Açtığım Görevler */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Açtığım Görevler</h2>
                <Link href="/create" className="text-sm text-[#9945FF] hover:text-[#14F195] transition-colors font-medium">Yeni Görev Aç +</Link>
              </div>
              {created.length === 0 ? (
                <div className="p-8 text-center bg-white/[0.02] border border-white/5 rounded-2xl text-neutral-500">Henüz bir görev açmadınız.</div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {created.map(b => (
                    <Link key={b.pda} href={`/bounty/${b.pda}`} className="p-5 bg-[#0A0A0A] border border-white/10 rounded-xl hover:border-[#9945FF]/50 transition-all flex justify-between items-center group">
                      <div>
                        <p className="text-sm text-neutral-400 line-clamp-1 mb-2">{b.rule}</p>
                        <div className="flex items-center gap-3 text-xs">
                          <span className="font-mono-crypto text-[#14F195] bg-[#14F195]/10 px-2 py-1 rounded">{Number(b.amount)/LAMPORTS_PER_SOL} SOL</span>
                          <span className={`px-2 py-1 rounded ${b.status === 'open' ? 'bg-emerald-500/10 text-emerald-400' : b.status === 'submitted' ? 'bg-amber-500/10 text-amber-400' : 'bg-violet-500/10 text-violet-400'}`}>{b.status.toUpperCase()}</span>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-neutral-600 group-hover:text-white transition-colors" />
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Kazandığım Görevler */}
            <section>
              <h2 className="text-2xl font-bold mb-6">Kazandığım Görevler</h2>
              {earned.length === 0 ? (
                <div className="p-8 text-center bg-white/[0.02] border border-white/5 rounded-2xl text-neutral-500">Henüz bir ödül kazanmadınız.</div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {earned.map(b => (
                    <Link key={b.pda} href={`/bounty/${b.pda}`} className="p-5 bg-[#0A0A0A] border border-white/10 rounded-xl hover:border-[#14F195]/50 transition-all flex justify-between items-center group">
                      <div>
                        <p className="text-sm text-neutral-400 line-clamp-1 mb-2">{b.rule}</p>
                        <div className="flex items-center gap-3 text-xs">
                          <span className="font-mono-crypto text-amber-400 bg-amber-400/10 px-2 py-1 rounded">+{Number(b.amount)/LAMPORTS_PER_SOL} SOL</span>
                          <span className="text-neutral-500">Ödendi</span>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-neutral-600 group-hover:text-white transition-colors" />
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}