"use client";
import { useCallback, useEffect, useState } from "react";
import { Connection, LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import { DEVNET_RPC, getPhantom, PhantomProvider } from "@/lib/phantom";

export function usePhantom() {
  const [provider, setProvider] = useState<PhantomProvider | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<number | null>(null);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    const p = getPhantom();
    setProvider(p);
    if (!p) return;
    if (p.isConnected && p.publicKey) setAddress(p.publicKey.toBase58());
    const onConnect = () => {
      if (p.publicKey) setAddress(p.publicKey.toBase58());
    };
    const onDisconnect = () => {
      setAddress(null);
      setBalance(null);
    };
    const onAccountChanged = (pk: unknown) => {
      const pkObj = pk as PhantomPublicKey | null;
      setAddress(pkObj ? pkObj.toBase58() : null);
    };
    p.on("connect", onConnect);
    p.on("disconnect", onDisconnect);
    p.on("accountChanged", onAccountChanged);
    return () => {
      p.off("connect", onConnect);
      p.off("disconnect", onDisconnect);
      p.off("accountChanged", onAccountChanged);
    };
  }, []);

  const refreshBalance = useCallback(async (addr: string) => {
    try {
      const conn = new Connection(DEVNET_RPC, "confirmed");
      const lamports = await conn.getBalance(new PublicKey(addr));
      setBalance(lamports / LAMPORTS_PER_SOL);
    } catch {
      setBalance(null);
    }
  }, []);

  useEffect(() => {
    if (address) refreshBalance(address);
    else setBalance(null);
  }, [address, refreshBalance]);

  const connect = useCallback(async () => {
    if (!provider) {
      window.open("https://phantom.app/", "_blank");
      return;
    }
    setConnecting(true);
    try {
      const res = await provider.connect();
      setAddress(res.publicKey.toBase58());
    } finally {
      setConnecting(false);
    }
  }, [provider]);

  const disconnect = useCallback(async () => {
    if (provider) await provider.disconnect();
    setAddress(null);
    setBalance(null);
  }, [provider]);

  return { provider, address, balance, connecting, connect, disconnect, refreshBalance };
}

// local tip importu, dongüyü kırmak icin
type PhantomPublicKey = { toBase58(): string };
