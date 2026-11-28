import * as anchor from "@anchor-lang/core";
import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import fs from "fs";
import os from "os";
import path from "path";

export const connection = new Connection("https://api.devnet.solana.com", "confirmed");

export function loadKeypair(file: string): Keypair {
  const secret = JSON.parse(fs.readFileSync(file, "utf8"));
  return Keypair.fromSecretKey(Uint8Array.from(secret));
}

// keys/ klasorunde anahtar varsa yukler, yoksa uretip kaydeder (sadece Devnet testi icin)
export function loadOrCreateKeypair(name: string): Keypair {
  const dir = path.join(__dirname, "keys");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${name}.json`);
  if (fs.existsSync(file)) return loadKeypair(file);
  const kp = Keypair.generate();
  fs.writeFileSync(file, JSON.stringify(Array.from(kp.secretKey)));
  return kp;
}

export const payer = loadKeypair(path.join(os.homedir(), ".config/solana/id.json"));

export const provider = new anchor.AnchorProvider(connection, new anchor.Wallet(payer), {
  commitment: "confirmed",
});

const idl = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../target/idl/proofblink.json"), "utf8")
);
export const program = new anchor.Program(idl, provider);

export function bountyPda(creator: PublicKey, bountyId: anchor.BN): PublicKey {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("bounty"), creator.toBuffer(), bountyId.toArrayLike(Buffer, "le", 8)],
    program.programId
  )[0];
}
