import { Connection, PublicKey } from "@solana/web3.js";

const conn = new Connection("https://api.devnet.solana.com", "confirmed");
const pda = new PublicKey("DGCtJvLvM9fLmAqeqoB77hiDuhaiJJNXjy5T4Djxm5s3");
const info = await conn.getAccountInfo(pda);
if (!info) { console.log("HESAP YOK"); process.exit(1); }
const d = info.data;
console.log("lamports:", info.lamports);
console.log("dataLen :", d.length);
let o = 8;
const u64 = () => { let x = 0n; for (let i = 7; i >= 0; i--) x = (x << 8n) | BigInt(d[o + i]); o += 8; return x; };
const bountyId = u64();
const creator = new PublicKey(d.subarray(o, o + 32)); o += 32;
const verifier = new PublicKey(d.subarray(o, o + 32)); o += 32;
const amount = u64();
const status = d[o]; o += 1;
const claimant = new PublicKey(d.subarray(o, o + 32)); o += 32;
o += 32; // proof_hash
const bump = d[o]; o += 1;
const ruleLen = d[o] | (d[o+1]<<8) | (d[o+2]<<16) | (d[o+3]<<24); o += 4;
const rule = d.subarray(o, o + ruleLen).toString("utf-8");

console.log("bountyId:", bountyId.toString());
console.log("creator :", creator.toBase58());
console.log("verifier:", verifier.toBase58());
console.log("amount  :", amount.toString(), "lamport");
console.log("status  :", ["open","submitted","released","cancelled"][status]);
console.log("claimant:", claimant.toBase58());
console.log("bump    :", bump);
console.log("rule    :", JSON.stringify(rule));
