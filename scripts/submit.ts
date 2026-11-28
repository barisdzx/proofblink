import * as anchor from "@anchor-lang/core";
import fs from "fs";
import path from "path";
import { bountyPda, connection, loadOrCreateKeypair, payer, program } from "./common";

async function main() {
  const b = JSON.parse(fs.readFileSync(path.join(__dirname, "bounty.json"), "utf8"));
  const bountyId = new anchor.BN(b.bountyId);
  const bountyAddr = bountyPda(payer.publicKey, bountyId);

  // Isi yapacak kisi icin ayri bir cuzdan (claimant)
  const claimant = loadOrCreateKeypair("claimant");

  // Teslim linkinin 32 byte'lik ozeti (test icin rastgele)
  const proofHash = Array.from({ length: 32 }, () => Math.floor(Math.random() * 256));

  const sig = await (program.methods as any)
    .submitProof(proofHash)
    .accountsPartial({
      claimant: claimant.publicKey,
      bounty: bountyAddr,
    })
    .signers([claimant])
    .rpc();

  console.log("Islem: https://explorer.solana.com/tx/" + sig + "?cluster=devnet");
  console.log("Claimant:", claimant.publicKey.toBase58());

  const acc = await (program.account as any).bounty.fetch(bountyAddr);
  console.log("Durum:", JSON.stringify(acc.status));
  console.log("Claimant (zincirde):", acc.claimant.toBase58());

  fs.writeFileSync(
    path.join(__dirname, "claimant.json"),
    JSON.stringify({ claimant: claimant.publicKey.toBase58() }, null, 2)
  );
}
main().catch(console.error);
