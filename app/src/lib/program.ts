import {
  PublicKey,
  TransactionInstruction,
  SystemProgram,
} from "@solana/web3.js";

export const PROGRAM_ID = new PublicKey(
  "8ZCjUgJTXJQQSDZaJhW95HL48y6pYWPtRALLumrtS2w6"
);
const BOUNTY_SEED = Buffer.from("bounty");
const CREATE_BOUNTY_DISC = Buffer.from([122, 90, 14, 143, 8, 125, 200, 2]);
const SUBMIT_PROOF_DISC = Buffer.from([54, 241, 46, 84, 4, 212, 46, 94]);
const RELEASE_FUNDS_DISC = Buffer.from([225, 88, 91, 108, 126, 52, 2, 26]);

function u64ToLe(v: bigint): Buffer {
  const b = Buffer.alloc(8);
  let x = v;
  for (let i = 0; i < 8; i++) {
    b[i] = Number(x & BigInt(0xff));
    x = x >> BigInt(8);
  }
  return b;
}

function readU64Le(buf: Buffer, o: number): bigint {
  let x = BigInt(0);
  for (let i = 7; i >= 0; i--) {
    x = (x << BigInt(8)) | BigInt(buf[o + i]);
  }
  return x;
}

function borshString(s: string): Buffer {
  const bytes = Buffer.from(s, "utf-8");
  const len = Buffer.alloc(4);
  len[0] = bytes.length & 0xff;
  len[1] = (bytes.length >> 8) & 0xff;
  len[2] = (bytes.length >> 16) & 0xff;
  len[3] = (bytes.length >> 24) & 0xff;
  return Buffer.concat([len, bytes]);
}

export function bountyPda(creator: PublicKey, bountyId: bigint): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [BOUNTY_SEED, creator.toBuffer(), u64ToLe(bountyId)],
    PROGRAM_ID
  );
}

export function buildCreateBountyIx(args: {
  creator: PublicKey;
  bountyId: bigint;
  verifier: PublicKey;
  amount: bigint;
  rule: string;
}): TransactionInstruction {
  const [bounty] = bountyPda(args.creator, args.bountyId);
  const data = Buffer.concat([
    CREATE_BOUNTY_DISC,
    u64ToLe(args.bountyId),
    args.verifier.toBuffer(),
    u64ToLe(args.amount),
    borshString(args.rule),
  ]);
  return new TransactionInstruction({
    programId: PROGRAM_ID,
    keys: [
      { pubkey: args.creator, isSigner: true, isWritable: true },
      { pubkey: bounty, isSigner: false, isWritable: true },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ],
    data,
  });
}

export function buildSubmitProofIx(args: {
  claimant: PublicKey;
  bounty: PublicKey;
  proofHash: Uint8Array;
}): TransactionInstruction {
  if (args.proofHash.length !== 32) throw new Error("proofHash 32 byte olmali");
  const data = Buffer.concat([SUBMIT_PROOF_DISC, Buffer.from(args.proofHash)]);
  return new TransactionInstruction({
    programId: PROGRAM_ID,
    keys: [
      { pubkey: args.claimant, isSigner: true, isWritable: false },
      { pubkey: args.bounty, isSigner: false, isWritable: true },
    ],
    data,
  });
}

export function buildReleaseFundsIx(args: {
  verifier: PublicKey;
  claimant: PublicKey;
  bounty: PublicKey;
  proofHash: Uint8Array;
}): TransactionInstruction {
  if (args.proofHash.length !== 32) throw new Error("proofHash 32 byte olmali");
  const data = Buffer.concat([RELEASE_FUNDS_DISC, Buffer.from(args.proofHash)]);
  return new TransactionInstruction({
    programId: PROGRAM_ID,
    keys: [
      { pubkey: args.verifier, isSigner: true, isWritable: false },
      { pubkey: args.claimant, isSigner: false, isWritable: true },
      { pubkey: args.bounty, isSigner: false, isWritable: true },
    ],
    data,
  });
}

export type BountyStatus = "open" | "submitted" | "released" | "cancelled";
const STATUSES: BountyStatus[] = ["open", "submitted", "released", "cancelled"];

export type BountyAccount = {
  bountyId: bigint;
  creator: PublicKey;
  verifier: PublicKey;
  amount: bigint;
  status: BountyStatus;
  claimant: PublicKey;
  proofHash: Uint8Array;
  bump: number;
  rule: string;
};

export function decodeBounty(data: Buffer): BountyAccount | null {
  if (data.length < 8 + 8 + 32 + 32 + 8 + 1 + 32 + 32 + 1 + 4) return null;
  let o = 8;
  const bountyId = readU64Le(data, o); o += 8;
  const creator = new PublicKey(data.subarray(o, o + 32)); o += 32;
  const verifier = new PublicKey(data.subarray(o, o + 32)); o += 32;
  const amount = readU64Le(data, o); o += 8;
  const status = STATUSES[data[o]]; o += 1;
  const claimant = new PublicKey(data.subarray(o, o + 32)); o += 32;
  const proofHash = new Uint8Array(data.subarray(o, o + 32)); o += 32;
  const bump = data[o]; o += 1;
  const ruleLen =
    data[o] | (data[o + 1] << 8) | (data[o + 2] << 16) | (data[o + 3] << 24);
  o += 4;
  const rule = data.subarray(o, o + ruleLen).toString("utf-8");
  return { bountyId, creator, verifier, amount, status, claimant, proofHash, bump, rule };
}

export async function sha256(data: Uint8Array): Promise<Uint8Array> {
  const buf = await crypto.subtle.digest("SHA-256", data as unknown as ArrayBuffer);
  return new Uint8Array(buf);
}

export function hex(u8: Uint8Array): string {
  return Array.from(u8).map((b) => b.toString(16).padStart(2, "0")).join("");
}

// ---- cancel_bounty ----
// Discriminator'ı hesaplamak için: sha256("global:cancel_bounty").slice(0, 8)
// ---- cancel_bounty ----
const CANCEL_BOUNTY_DISC = Buffer.from([109, 88, 227, 96, 221, 30, 213, 1]);

export function buildCancelBountyIx(args: {
  creator: PublicKey;
  bounty: PublicKey;
}): TransactionInstruction {
  return new TransactionInstruction({
    programId: PROGRAM_ID,
    keys: [
      { pubkey: args.creator, isSigner: true, isWritable: true },
      { pubkey: args.bounty, isSigner: false, isWritable: true },
    ],
    data: CANCEL_BOUNTY_DISC,
  });
}