import * as anchor from "@anchor-lang/core";
import { Connection, Keypair } from "@solana/web3.js";
import fs from "fs";
import os from "os";
import path from "path";

const secret = JSON.parse(
  fs.readFileSync(path.join(os.homedir(), ".config/solana/id.json"), "utf8")
);
const keypair = Keypair.fromSecretKey(Uint8Array.from(secret));

const connection = new Connection("https://api.devnet.solana.com", "confirmed");
const provider = new anchor.AnchorProvider(connection, new anchor.Wallet(keypair), {
  commitment: "confirmed",
});

const idl = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../target/idl/proofblink.json"), "utf8")
);
const program = new anchor.Program(idl, provider);

console.log("Program ID:", program.programId.toBase58());
console.log("Instructions:", Object.keys(program.methods));
