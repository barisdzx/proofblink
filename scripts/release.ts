import * as anchor from "@anchor-lang/core";
import fs from "fs";
import path from "path";
import { bountyPda, connection, loadOrCreateKeypair, payer, program } from "./common";

async function main() {
  const b = JSON.parse(fs.readFileSync(path.join(__dirname, "bounty.json"), "utf8"));
  const c = JSON.parse(fs.readFileSync(path.join(__dirname, "claimant.json"), "utf8"));

  const bountyId = new anchor.BN(b.bountyId);
  const bountyAddr = bountyPda(payer.publicKey, bountyId);
  const claimant = new anchor.web3.PublicKey(c.claimant);
  const verifier = loadOrCreateKeypair("verifier");

  const before = await connection.getBalance(claimant);

  // Kanit ozeti (test icin rastgele)
  const proofHash = Array.from({ length: 32 }, () => Math.floor(Math.random() * 256));

  const sig = await (program.methods as any)
    .releaseFunds(proofHash)
    .accountsPartial({
      verifier: verifier.publicKey,
      claimant,
      bounty: bountyAddr,
    })
    .signers([verifier])
    .rpc();

  const after = await connection.getBalance(claimant);

  console.log("Islem: https://explorer.solana.com/tx/" + sig + "?cluster=devnet");
  console.log("Claimant once :", before);
  console.log("Claimant sonra:", after);
  console.log("Fark          :", after - before, "lamport");

  const info = await connection.getAccountInfo(bountyAddr);
  console.log("Bounty hesabi kapandi mi?:", info === null);
}
main().catch(console.error);
