import { NextResponse } from "next/server";
import { Connection, Keypair, PublicKey, Transaction } from "@solana/web3.js";
import Firecrawl from "@mendable/firecrawl-js";
import { GoogleGenAI } from "@google/genai";
import { decodeBounty, buildReleaseFundsIx } from "@/lib/program";
import { supabaseAdmin } from "@/lib/supabase";
import fs from "fs";
import path from "path";
import crypto from "crypto";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function POST(req: Request) {
  try {
    const { bountyPda, claimant, submittedUrl } = await req.json();

    if (!bountyPda || !claimant || !submittedUrl) {
      return NextResponse.json({ error: "Eksik parametreler" }, { status: 400 });
    }

    const conn = new Connection("https://api.devnet.solana.com", "confirmed");
    const pda = new PublicKey(bountyPda);
    const info = await conn.getAccountInfo(pda);
    if (!info) throw new Error("Bounty zincirde bulunamadi");
    
    const bounty = decodeBounty(Buffer.from(info.data));
    if (!bounty) throw new Error("Bounty decode edilemedi");
    if (bounty.status !== "submitted") throw new Error("Bounty su an submitted durumunda degil");

    const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY! });
    console.log("Firecrawl taramasi basliyor:", submittedUrl);
    
    const scrapeResponse: any = await firecrawl.v1.scrapeUrl(submittedUrl, { 
      formats: ["markdown"],
      onlyMainContent: true 
    });
    const pageContent = scrapeResponse.markdown || "";
    
    if (!pageContent) throw new Error("Sayfa icerigi okunamadi.");

    console.log("Yapay Zeka kontrolu basliyor...");
    
    const prompt = `
      You are an autonomous smart contract arbiter. Your task is to check if the "Web Page Content" satisfies the "Rule".
      The rule and content might be in different languages, but you understand all languages.

      RULE: "${bounty.rule}"

      WEB PAGE CONTENT:
      ---
      ${pageContent.substring(0, 4000)}
      ---

      Question: Does the web page content satisfy the rule?
      Answer strictly with "YES" or "NO" (or "EVET" or "HAYIR"). Do not write anything else.
    `;

    let aiResponse = "";
    let success = false;
    // En stabil calisan modelleri kullaniyoruz
    const modelsToTry = ["gemini-2.0-flash", "gemini-1.5-flash"]; 

    for (const modelName of modelsToTry) {
      if (success) break;
      let attempts = 0;
      const maxAttempts = 2; 
      let delay = 1000;

      while (attempts < maxAttempts) {
        try {
          console.log(`Denenen model: ${modelName} (Deneme ${attempts + 1}/${maxAttempts})`);
          
          const generatePromise = ai.models.generateContent({
            model: modelName,
            contents: prompt,
          });
          
          const timeoutPromise = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error("API Timeout (8s)")), 8000) 
          );

          const result = await Promise.race([generatePromise, timeoutPromise]) as any;
          
          aiResponse = result.text ? result.text.trim().toUpperCase() : "";
          success = true;
          break;
        } catch (aiError: any) {
          attempts++;
          console.warn(`${modelName} basarisiz (Deneme ${attempts}): ${aiError.message}`);
          if (attempts >= maxAttempts) break;
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2; 
        }
      }
    }

    let isVerified = false;
    let finalMessage = "";

    if (success) {
      console.log("Yapay Zeka Cevabi:", aiResponse);
      isVerified = aiResponse.includes("EVET") || aiResponse.includes("YES");
      finalMessage = aiResponse;
    } else {
      // FALLBACK: Eger yapay zeka çökerse, eski yöntemle (kelime arama) devam et
      console.warn("Yapay Zeka yanit vermedi. Yedek sisteme geciliyor (Kelime arama)...");
      const match = bounty.rule.match(/['"](.*?)['"]/);
      const keywordToSearch = match ? match[1] : bounty.rule;
      
      isVerified = pageContent.toLowerCase().includes(keywordToSearch.toLowerCase());
      finalMessage = isVerified ? "Fallback: Keyword Found" : "Fallback: Keyword Not Found";
      console.log("Fallback Sonucu:", finalMessage);
    }

    if (!isVerified) {
      await supabaseAdmin.from("proofs").insert({
        bounty_pda: bountyPda,
        submitted_url: submittedUrl,
        proof_hash: "failed",
        is_verified: false,
        firecrawl_result: { ai_response: finalMessage, message: "Dogrulama basarisiz." }
      });
      return NextResponse.json({ success: false, message: `Otonom Yargic (AI) kurali reddetti. Cevap: ${finalMessage}` });
    }

    // Vercel'de process.env.VERIFIER_KEYPAIR olarak saklayacagiz
    const secretString = process.env.VERIFIER_KEYPAIR;
    if (!secretString) throw new Error("Verifier keypair bulunamadi!");
    const secret = JSON.parse(secretString);
    const verifierKeypair = Keypair.fromSecretKey(Uint8Array.from(secret));

    const proofHash = crypto.createHash("sha256").update(submittedUrl).digest();
    const ix = buildReleaseFundsIx({
      verifier: verifierKeypair.publicKey,
      claimant: new PublicKey(claimant),
      bounty: pda,
      proofHash: proofHash,
    });

    const tx = new Transaction().add(ix);
    tx.feePayer = verifierKeypair.publicKey;
    const { blockhash } = await conn.getLatestBlockhash("confirmed");
    tx.recentBlockhash = blockhash;
    
    tx.sign(verifierKeypair);
    const sig = await conn.sendRawTransaction(tx.serialize());
    await conn.confirmTransaction(sig, "confirmed");

    await supabaseAdmin.from("proofs").insert({
      bounty_pda: bountyPda,
      submitted_url: submittedUrl,
      proof_hash: proofHash.toString("hex"),
      is_verified: true,
      firecrawl_result: { ai_response: finalMessage, success: true }
    });
    
    await supabaseAdmin.from("bounties").update({ status: "released" }).eq("pda_address", bountyPda);

    return NextResponse.json({ success: true, signature: sig });
  } catch (error: any) {
    console.error("Dogrulama hatasi:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}