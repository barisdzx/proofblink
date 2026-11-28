export type PhantomPublicKey = { toBase58(): string };

export type PhantomProvider = {
  publicKey: PhantomPublicKey | null;
  isConnected: boolean;
  connect: (opts?: { onlyIfTrusted?: boolean }) => Promise<{ publicKey: PhantomPublicKey }>;
  disconnect: () => Promise<void>;
  on: (event: string, handler: (...args: unknown[]) => void) => void;
  off: (event: string, handler: (...args: unknown[]) => void) => void;
  signAndSendTransaction: (tx: unknown) => Promise<{ signature: string }>;
  signTransaction: (tx: unknown) => Promise<unknown>;
};

export function getPhantom(): PhantomProvider | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    phantom?: { solana?: PhantomProvider };
    solana?: PhantomProvider & { isPhantom?: boolean };
  };
  if (w.phantom?.solana) return w.phantom.solana;
  if (w.solana?.isPhantom) return w.solana;
  return null;
}

export const DEVNET_RPC = "https://api.devnet.solana.com";

export function short(addr: string, n = 4): string {
  return addr.length <= n * 2 + 3 ? addr : `${addr.slice(0, n)}...${addr.slice(-n)}`;
}
