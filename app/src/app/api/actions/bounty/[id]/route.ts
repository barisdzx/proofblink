import { NextRequest, NextResponse } from "next/server";
import { Connection, PublicKey, Transaction } from "@solana/web3.js";
import { buildSubmitProofIx } from "@/lib/program";
import crypto from "crypto";

// CORS ayarlari (Blink'lerin disaridan erisimi icin zorunludur)
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Content-Encoding, Accept-Encoding",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

// GET: Blink metadatasi (Cuzdanin gorecegi bilgiler)
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; // PDA adresi

  return NextResponse.json(
    {
      icon: "https://ucarecdn.com/7b8f6d4d-9b6c-4e8b-8d6d-5b6c4e8b8d6d/solana.jpg", // Ornek bir ikon
      title: "ProofBlink Görev Teslimi",
      description: "Bu görevi teslim etmek için cüzdanınızı bağlayın. Kurala uygunluğu sistem otomatik doğrulayacaktır.",
      label: "Görevi Teslim Et",
      links: {
        actions: [
          {
            label: "Teslim Et",
            href: `/api/actions/bounty/${id}?url={url}`, // Kullanici url parametresi gonderebilir
          },
        ],
      },
    },
    { headers: corsHeaders }
  );
}

// POST: Kullanicidan gelen istegi Solana islemine cevirir
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params; // PDA adresi
    const body = await req.json();
    const account = body.account; // Kullanicinin cuzdani

    if (!account) {
      return NextResponse.json({ error: "Cuzdan adresi gerekli" }, { status: 400, headers: corsHeaders });
    }

    const claimant = new PublicKey(account);
    const bountyPda = new PublicKey(id);

    // Test icin varsayilan bir URL hash'i, gercekte URL parametresinden alinabilir
    const urlToSubmit = req.nextUrl.searchParams.get("url") || "https://www.google.com/search?q=ProofBlink";
    const proofHash = crypto.createHash("sha256").update(urlToSubmit).digest();

    const ix = buildSubmitProofIx({
      claimant,
      bounty: bountyPda,
      proofHash,
    });

    const conn = new Connection("https://api.devnet.solana.com", "confirmed");
    const { blockhash } = await conn.getLatestBlockhash("confirmed");

    const tx = new Transaction().add(ix);
    tx.recentBlockhash = blockhash;
    tx.feePayer = claimant;
    tx.sign(); // Kullanici imzalayacagi icin burada bos birakiyoruz

    const serializedTx = tx.serialize({ requireAllSignatures: false }).toString("base64");

    return NextResponse.json(
      {
        transaction: serializedTx,
        message: "Görevi başarıyla teslim ediyorsunuz!",
      },
      { headers: corsHeaders }
    );
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders });
  }
}
