import * as anchor from "@anchor-lang/core";
import fs from "fs";
import path from "path";
import { bountyPda, connection, loadOrCreateKeypair, payer, program } from "./common";

async function main() {
  const verifier = loadOrCreateKeypair("verifier");
  const bountyId = new anchor.BN(Date.now());
  const amount = new anchor.BN(10_000_000); // 0.01 SOL
  const bounty = bountyPda(payer.publicKey, bountyId);

  const sig = await (program.methods as any)
    .createBounty(bountyId, verifier.publicKey, amount, "Test: sayfada ProofBlink yazisi yayinlanirsa")
    .accountsPartial({ creator: payer.publicKey, bounty })
    .rpc();

  console.log("Islem: https://explorer.solana.com/tx/" + sig + "?cluster=devnet");
  console.log("Bounty PDA:", bounty.toBase58());

  const acc = await (program.account as any).bounty.fetch(bounty);
  console.log("Durum:", JSON.stringify(acc.status));
  console.log("Kilitli odul (lamport):", acc.amount.toString());
  console.log("Kasa bakiyesi (lamport):", await connection.getBalance(bounty));

  fs.writeFileSync(
    path.join(__dirname, "bounty.json"),
    JSON.stringify({ bountyId: bountyId.toString(), bounty: bounty.toBase58() }, null, 2)
  );
}

main().catch(console.error);
