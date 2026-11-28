import * as anchor from "@anchor-lang/core";
import { bountyPda, connection, payer, program } from "./common";

const bounties = [
  { rule: "Wikipedia page must contain the word 'Solana'.", amount: 0.05 },
  { rule: "Page must contain 'Firecrawl' and be in English.", amount: 0.02 },
  { rule: "Page must contain 'Artificial Intelligence' and 'Future'.", amount: 0.1 },
  { rule: "Google search results must include 'ProofBlink'.", amount: 0.01 }
];

async function main() {
  console.log("🚀 4 adet test görevi oluşturuluyor...\n");

  for (let i = 0; i < bounties.length; i++) {
    const b = bounties[i];
    // Her görev için benzersiz bir ID (Zaman damgası + index)
    const bountyId = new anchor.BN(Date.now() + i * 1000);
    const amount = new anchor.BN(b.amount * anchor.web3.LAMPORTS_PER_SOL);
    const pda = bountyPda(payer.publicKey, bountyId);

    try {
      const sig = await (program.methods as any)
        .createBounty(bountyId, payer.publicKey, amount, b.rule) // Verifier olarak CLI cüzdanını (payer) kullanıyoruz
        .accountsPartial({ creator: payer.publicKey, bounty: pda })
        .rpc();

      console.log(`✅ Görev ${i+1} oluşturuldu: "${b.rule}"`);
      console.log(`   Ödül: ${b.amount} SOL | PDA: ${pda.toBase58()}\n`);
    } catch (e) {
      console.error(`❌ Görev ${i+1} oluşturulamadı:`, e);
    }
  }
  console.log("✨ Tüm görevler başarıyla zincire yazıldı!");
}

main().catch(console.error);
