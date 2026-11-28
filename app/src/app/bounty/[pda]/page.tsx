"use client";
import { Suspense, useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { Connection, LAMPORTS_PER_SOL, PublicKey, Transaction } from "@solana/web3.js";
import { usePhantom } from "@/hooks/usePhantom";
import { DEVNET_RPC, short } from "@/lib/phantom";
import { BountyAccount, buildSubmitProofIx, decodeBounty, sha256, buildCancelBountyIx } from "@/lib/program";
import { ArrowLeft, CheckCircle2, Clock, ShieldCheck, Zap, ExternalLink, RefreshCw, Volume2, User, Bot, Share2, AlertTriangle } from "lucide-react";
import { ProofBlinkLogo } from "@/components/SolanaLogo";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";

const STATUS_STYLES: Record<string, { color: string; icon: any; tKey: string }> = {
  open: { color: "text-[#14F195] bg-[#14F195]/10 border-[#14F195]/20", icon: Clock, tKey: "b_open" },
  submitted: { color: "text-[#9945FF] bg-[#9945FF]/10 border-[#9945FF]/20", icon: RefreshCw, tKey: "b_sub" },
  released: { color: "text-foreground bg-foreground/10 border-foreground/20", icon: CheckCircle2, tKey: "b_rel" },
  cancelled: { color: "text-neutral-500 bg-neutral-500/10 border-neutral-500/20", icon: XIcon, tKey: "b_can" },
};
function XIcon(props: any) { return <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg> }

export default function BountyPageWrapper() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center"><RefreshCw className="animate-spin w-8 h-8 text-[#9945FF]" /></div>}>
      <BountyPageContent />
    </Suspense>
  );
}

function BountyPageContent() {
  const params = useParams();
  const pdaStr = params?.pda as string;
  const router = useRouter();
  const { t } = useLanguage();
  const { provider, address, connect, refreshBalance } = usePhantom();
  
  const [bounty, setBounty] = useState<BountyAccount | null>(null);
  const [lamports, setLamports] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [submitUrl, setSubmitUrl] = useState("https://en.wikipedia.org/wiki/Solana");
  const [busy, setBusy] = useState(false);
  const [txSig, setTxSig] = useState<string | null>(null);
  const [verifyStep, setVerifyStep] = useState(0);

  const load = useCallback(async () => {
    if (!pdaStr) return;
    setLoading(true); setErr(null);
    try {
      const conn = new Connection(DEVNET_RPC, "confirmed");
      const pda = new PublicKey(pdaStr);
      const info = await Promise.race([conn.getAccountInfo(pda), new Promise<null>((_, reject) => setTimeout(() => reject(new Error("Timeout")), 8000))]);
      if (!info) throw new Error("Not found");
      const decoded = decodeBounty(Buffer.from(info.data));
      if (!decoded) throw new Error("Decode error");
      setBounty(decoded); setLamports(info.lamports);
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }, [pdaStr]);

  useEffect(() => { load(); }, [load]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setErr(null); setTxSig(null);
    if (!provider || !address) { await connect(); return; }
    if (!bounty || !pdaStr) return;
    setBusy(true);
    try {
      const claimant = new PublicKey(address);
      const hash = await sha256(new TextEncoder().encode(submitUrl.trim()));
      const ix = buildSubmitProofIx({ claimant, bounty: new PublicKey(pdaStr), proofHash: hash });
      const conn = new Connection(DEVNET_RPC, "confirmed");
      const tx = new Transaction().add(ix);
      tx.feePayer = claimant;
      const { blockhash } = await conn.getLatestBlockhash("confirmed");
      tx.recentBlockhash = blockhash;
      const res = (await provider.signAndSendTransaction(tx)) as any;
      const sig = typeof res === "string" ? res : res.signature;
      setTxSig(sig);
      await conn.confirmTransaction(sig, "confirmed");
      await refreshBalance(address);
      setTimeout(async () => { await load(); }, 1000);
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }

  async function handleVerify() {
    setBusy(true); setErr(null); setVerifyStep(1);
    const step1 = setTimeout(() => setVerifyStep(2), 2000);
    const step2 = setTimeout(() => setVerifyStep(3), 5000);
    try {
      const res = await fetch("/api/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bountyPda: pdaStr, claimant: bounty?.claimant.toBase58(), submittedUrl: submitUrl }) });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || data.error);
      await load();
    } catch (e: any) { setErr(e.message); } finally { clearTimeout(step1); clearTimeout(step2); setBusy(false); setVerifyStep(0); }
  }

  async function handleCancel() {
    if (!provider || !address) return;
    setBusy(true); setErr(null);
    try {
      const ix = buildCancelBountyIx({ creator: new PublicKey(address), bounty: new PublicKey(pdaStr) });
      const conn = new Connection(DEVNET_RPC, "confirmed");
      const tx = new Transaction().add(ix);
      tx.feePayer = new PublicKey(address);
      const { blockhash } = await conn.getLatestBlockhash("confirmed");
      tx.recentBlockhash = blockhash;
      const res = (await provider.signAndSendTransaction(tx)) as any;
      const sig = typeof res === "string" ? res : res.signature;
      await conn.confirmTransaction(sig, "confirmed");
      toast.success("Bounty cancelled & refunded.");
      router.push("/explore");
    } catch (e: any) { setErr(e.message); toast.error(e.message); } finally { setBusy(false); }
  }

  if (!pdaStr || loading) return <div className="min-h-screen bg-background flex items-center justify-center"><RefreshCw className="animate-spin w-8 h-8 text-[#9945FF]" /></div>;
  if (!bounty) return <div className="min-h-screen bg-background flex items-center justify-center text-red-400">Not found</div>;

  const isCreator = address === bounty.creator.toBase58();
  const StatusIconComp = STATUS_STYLES[bounty.status].icon;

  return (
    <div className="min-h-screen max-w-4xl mx-auto px-6 py-12">
      <header className="flex items-center justify-between mb-8">
        <button onClick={() => router.push("/explore")} className="flex items-center gap-2 text-sm text-neutral-500 hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> {t("nav_explore")}
        </button>
        <div className="flex items-center gap-3">
          <button onClick={() => {
              const text = encodeURIComponent(`🚀 New bounty on ProofBlink!\n\n${bounty.rule}\n${(Number(bounty.amount) / LAMPORTS_PER_SOL).toFixed(2)} SOL\n\n#Solana #Blink`);
              window.open(`https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(window.location.href)}`, "_blank");
            }} className="flex items-center gap-2 text-xs font-bold bg-[#1DA1F2]/10 text-[#1DA1F2] hover:bg-[#1DA1F2]/20 px-3 py-1.5 rounded-full transition-colors">
            <Share2 className="w-3.5 h-3.5" /> {t("b_share_btn")}
          </button>
          <div className="font-mono-crypto text-xs text-neutral-500 bg-neutral-200 dark:bg-white/5 px-3 py-1.5 rounded-full flex items-center gap-2">
            <ProofBlinkLogo className="w-4 h-4" /> {short(pdaStr, 8)}
          </div>
        </div>
      </header>

      <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-2xl relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#14F195] via-foreground to-[#9945FF]" />
        
        <div className="border-b border-border p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-foreground/[0.02]">
          <div>
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-bold tracking-wider mb-4 ${STATUS_STYLES[bounty.status].color}`}>
              <StatusIconComp className="w-3.5 h-3.5" /> {t(STATUS_STYLES[bounty.status].tKey)}
            </div>
            <h1 className="text-5xl font-bold flex items-baseline gap-2">
              <span className="font-mono-crypto text-transparent bg-clip-text bg-gradient-to-r from-[#14F195] to-[#9945FF]">
                {(Number(bounty.amount) / LAMPORTS_PER_SOL).toFixed(2)}
              </span>
              <span className="text-2xl text-neutral-500">SOL</span>
            </h1>
          </div>
          <div className="text-left md:text-right">
            <p className="text-sm text-neutral-500 mb-1 uppercase tracking-wider font-semibold">{t("b_vault")}</p>
            <p className="font-mono-crypto text-xl text-foreground bg-neutral-200 dark:bg-white/5 px-4 py-2 rounded-lg inline-block border border-border">{(lamports / LAMPORTS_PER_SOL).toFixed(4)} SOL</p>
          </div>
        </div>

        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-border bg-foreground/[0.01]">
          <div className="md:col-span-2">
            <h3 className="text-sm font-semibold text-neutral-500 mb-2 flex items-center gap-2 uppercase tracking-wider"><ShieldCheck className="w-4 h-4 text-[#14F195]" /> {t("b_rule")}</h3>
            <p className="text-xl text-foreground leading-relaxed bg-background p-5 rounded-xl border border-border shadow-inner">{bounty.rule}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-neutral-500 mb-2 flex items-center gap-2"><User className="w-4 h-4" /> {t("b_creator")}</h3>
            <p className="font-mono-crypto text-sm text-neutral-500">{short(bounty.creator.toBase58(), 6)}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-neutral-500 mb-2 flex items-center gap-2"><Bot className="w-4 h-4" /> {t("b_verifier")}</h3>
            <p className="text-sm text-[#9945FF] font-medium flex items-center gap-2">
              <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#9945FF] opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-[#9945FF]"></span></span>
              {t("b_judge")}
            </p>
          </div>
        </div>

        <div className="p-8 bg-background relative overflow-hidden">
          {bounty.status === "open" && (
            <>
              {isCreator ? (
                <div className="text-center py-8 relative z-10">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-500/10 mb-4 ring-1 ring-amber-500/30">
                    <AlertTriangle className="w-8 h-8 text-amber-500" />
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-foreground">{t("b_owner_title")}</h3>
                  <p className="text-sm text-neutral-500 mb-6">{t("b_owner_desc")}</p>
                  <button onClick={handleCancel} disabled={busy} className="rounded-xl bg-red-500/10 text-red-500 border border-red-500/20 px-6 py-3 font-bold hover:bg-red-500/20 transition-all">
                    {busy ? t("b_cancel_busy") : t("b_cancel_btn")}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
                  <h3 className="text-xl font-bold mb-1 text-foreground">{t("b_submit_title")}</h3>
                  <p className="text-sm text-neutral-500 mb-4">{t("b_submit_desc")}</p>
                  <input type="url" required value={submitUrl} onChange={(e) => setSubmitUrl(e.target.value)} className="w-full rounded-xl border border-border bg-card px-4 py-4 text-sm outline-none focus:border-[#9945FF]/50 transition-all font-mono-crypto" />
                  <button type="submit" disabled={busy} className="w-full rounded-xl bg-gradient-to-r from-[#9945FF] to-[#8a3df2] text-white font-bold py-4 hover:opacity-90 transition-all active:scale-95 disabled:opacity-50">
                    {busy ? t("create_btn_busy") : t("b_submit_btn")}
                  </button>
                </form>
              )}
            </>
          )}

          {bounty.status === "submitted" && (
            <div className="text-center py-8 relative z-10">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#14F195]/10 mb-6 ring-1 ring-[#14F195]/30">
                {busy ? <RefreshCw className="w-10 h-10 text-[#14F195] animate-spin" /> : <Zap className="w-10 h-10 text-[#14F195]" />}
              </div>
              <h3 className="text-2xl font-bold mb-3 text-foreground">{t("b_verify_title")}</h3>
              {!busy ? (
                <p className="text-sm text-neutral-500 mb-8 max-w-md mx-auto">{t("b_verify_desc")}</p>
              ) : (
                <div className="mb-8 space-y-4 max-w-sm mx-auto text-left bg-card p-5 rounded-2xl border border-border">
                  <div className={`flex items-center gap-3 text-sm ${verifyStep >= 1 ? 'text-[#14F195]' : 'text-neutral-500'}`}>
                    {verifyStep > 1 ? <CheckCircle2 className="w-5 h-5" /> : <RefreshCw className={`w-5 h-5 ${verifyStep === 1 ? 'animate-spin' : ''}`} />}<span>{t("b_step1")}</span>
                  </div>
                  <div className={`flex items-center gap-3 text-sm ${verifyStep >= 2 ? 'text-[#14F195]' : 'text-neutral-500'}`}>
                    {verifyStep > 2 ? <CheckCircle2 className="w-5 h-5" /> : <RefreshCw className={`w-5 h-5 ${verifyStep === 2 ? 'animate-spin' : ''}`} />}<span>{t("b_step2")}</span>
                  </div>
                  <div className={`flex items-center gap-3 text-sm ${verifyStep >= 3 ? 'text-[#14F195]' : 'text-neutral-500'}`}>
                    <RefreshCw className={`w-5 h-5 ${verifyStep === 3 ? 'animate-spin text-[#14F195]' : ''}`} /><span>{t("b_step3")}</span>
                  </div>
                </div>
              )}
              {!busy && <button onClick={handleVerify} className="rounded-xl bg-[#14F195] text-black px-8 py-4 font-bold hover:bg-[#10c47a] transition-all active:scale-95 mx-auto flex items-center justify-center gap-2"><Zap className="w-6 h-6" /> {t("b_verify_btn")}</button>}
            </div>
          )}

          {bounty.status === "released" && (
            <div className="text-center py-8 relative z-10">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-foreground/5 mb-6 ring-1 ring-border">
                <CheckCircle2 className="w-10 h-10 text-foreground" />
              </div>
              <h3 className="text-2xl font-bold mb-2 text-foreground">{t("b_paid_title")}</h3>
              <p className="text-sm text-neutral-500 mb-8">{t("b_paid_desc")}</p>
              <button onClick={async () => {
                  const res = await fetch("/api/voice", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amount: (Number(bounty.amount) / LAMPORTS_PER_SOL).toFixed(2), rule: bounty.rule }) });
                  if (res.ok) { const blob = await res.blob(); new Audio(URL.createObjectURL(blob)).play(); }
                }} className="inline-flex items-center gap-2 rounded-full border border-border bg-foreground/5 px-6 py-3 text-sm font-medium text-foreground hover:bg-foreground/10 transition-all">
                <Volume2 className="w-4 h-4" /> {t("b_voice_btn")}
              </button>
            </div>
          )}

          {err && <div className="mt-6 p-4 rounded-xl border border-red-500/20 bg-red-500/10 text-sm text-red-400 break-words relative z-10">{err}</div>}
          {txSig && <a href={`https://explorer.solana.com/tx/${txSig}?cluster=devnet`} target="_blank" rel="noreferrer" className="mt-6 flex items-center justify-center gap-2 text-sm text-[#14F195] hover:text-[#10c47a] relative z-10 font-medium"><ExternalLink className="w-4 h-4" /> {t("b_tx")}</a>}
        </div>
      </div>
    </div>
  );
}