import * as anchor from "@anchor-lang/core";
import { PublicKey } from "@solana/web3.js";
import fs from "fs";
import path from "path";
import { bountyPda, connection, payer, program } from "./common";

(async () => {
  const b = JSON.parse(fs.readFileSync(path.join(__dirname, "bounty.json"), "utf8"));
  const bountyId = new anchor.BN(b.bountyId);
  const pda = bountyPda(payer.publicKey, bountyId);

  const acc = await (program.account as any).bounty.fetch(pda);
  console.log("Bounty PDA      :", pda.toBase58());
  console.log("Durum           :", JSON.stringify(acc.status));
  console.log("Creator         :", acc.creator.toBase58());
  console.log("Claimant        :", acc.claimant.toBase58());
  console.log("Amount (lamport):", acc.amount.toString());
  console.log("Proof hash      :", Buffer.from(acc.proofHash).toString("hex"));
  console.log("PDA bakiye      :", await connection.getBalance(pda), "(sadece kira kalmis olmali)");
  console.log("Creator bakiye  :", await connection.getBalance(payer.publicKey));
})();
