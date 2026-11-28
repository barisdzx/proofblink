"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Connection, LAMPORTS_PER_SOL, PublicKey, Transaction } from "@solana/web3.js";
import { usePhantom } from "@/hooks/usePhantom";
import { DEVNET_RPC } from "@/lib/phantom";
import { bountyPda, buildCreateBountyIx } from "@/lib/program";
import { Lock, ShieldAlert } from "lucide-react";
import { ProofBlinkLogo } from "@/components/SolanaLogo";
import { Navbar } from "@/components/Navbar";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";

const VERIFIER_PUBKEY = "46fVZDePQ25z3ewYSxQTBmJ6Pg98bnEgGNoGehFixV7z";

export default function CreatePage() {
  const router = useRouter();
  const { t } = useLanguage();
  const { provider, address, connecting, connect, refreshBalance } = usePhantom();
  const [rule, setRule] = useState("The webpage must contain the word 'Solana' and be in English.");
  const [amountSol, setAmountSol] = useState("0.01");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!provider || !address) { await connect(); return; }
    setBusy(true);
    const toastId = toast.loading(t("create_btn_busy"));

    try {
      const parsedAmount = parseFloat(amountSol);
      if (isNaN(parsedAmount) || parsedAmount <= 0) throw new Error("Invalid amount");

      const creator = new PublicKey(address);
      const bountyId = BigInt(Date.now());
      const amount = BigInt(Math.round(parsedAmount * LAMPORTS_PER_SOL));
      const verifierPubkey = new PublicKey(VERIFIER_PUBKEY);

      const ix = buildCreateBountyIx({ creator, bountyId, verifier: verifierPubkey, amount, rule });
      const conn = new Connection(DEVNET_RPC, "confirmed");
      const tx = new Transaction().add(ix);
      tx.feePayer = creator;
      const { blockhash } = await conn.getLatestBlockhash("confirmed");
      tx.recentBlockhash = blockhash;
      
      const res = (await provider.signAndSendTransaction(tx)) as unknown as { signature: string } | string;
      const sig = typeof res === "string" ? res : res.signature;
      
      const confirmation = await conn.confirmTransaction(sig, "confirmed");
      if (confirmation.value.err) throw new Error("Tx failed");
      
      await refreshBalance(address);
      toast.success("Bounty created successfully!", { id: toastId });
      router.push("/explore");
      
    } catch (e: any) {
      const msg = e.message || "Unknown error";
      toast.error(msg.includes("User rejected") ? "Transaction rejected." : msg, { id: toastId });
      setBusy(false); 
    } 
  }

  return (
    <div className="min-h-screen relative">
      <Navbar />
      <main className="max-w-2xl mx-auto px-6 py-12">
        <div className="mb-10 text-center">
          <div className="flex justify-center mb-4"><ProofBlinkLogo className="w-12 h-12" /></div>
          <h1 className="text-3xl font-bold mb-3 text-foreground">{t("create_title")}</h1>
          <p className="text-neutral-500 dark:text-neutral-400">{t("create_desc")}</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-6 bg-card border border-border p-8 rounded-3xl shadow-xl">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#9945FF]" /> {t("create_rule")}
            </label>
            <textarea value={rule} onChange={(e) => setRule(e.target.value)} maxLength={200} rows={3} className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-[#9945FF]/50 transition-all resize-none" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#14F195]" /> {t("create_amount")}
              </label>
              <input type="number" step="0.001" min="0.001" value={amountSol} onChange={(e) => setAmountSol(e.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-3 font-mono-crypto text-lg outline-none focus:border-[#14F195]/50 transition-all" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">{t("create_verifier")}</label>
              <input type="text" value={VERIFIER_PUBKEY} readOnly className="w-full rounded-xl border border-border bg-neutral-100 dark:bg-white/[0.02] px-4 py-3 font-mono-crypto text-xs text-neutral-500 cursor-not-allowed outline-none truncate" />
            </div>
          </div>

          <button type="submit" disabled={busy || connecting} className="w-full mt-4 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#9945FF] to-[#8a3df2] px-6 py-4 text-base font-bold text-white hover:opacity-90 transition-all shadow-[0_0_20px_rgba(153,69,255,0.3)] active:scale-95 disabled:opacity-50">
            {busy ? t("create_btn_busy") : t("create_btn")}
          </button>
        </form>
      </main>
    </div>
  );
}