import { NextResponse } from "next/server";
import { ElevenLabsClient } from "elevenlabs";

export async function POST(req: Request) {
  try {
    const { amount, rule } = await req.json();

    const client = new ElevenLabsClient({ apiKey: process.env.ELEVENLABS_API_KEY });
    
    // Turkce bir ses (Ornek bir voice ID, ElevenLabs uzerinden degistirilebilir)
    const voiceId = "pNInz6obpgDQGcFmaJgB"; // Adam (multilingual)
    
    const audioStream = await client.generate({
      voice: voiceId,
                  text: `Congratulations! ProofBlink task has been successfully verified. ${amount} SOL reward has been transferred to your wallet. Rule: ${rule}.`,
      model_id: "eleven_multilingual_v2",
    });

    // Stream'i Buffer'a cevirip response dön
    const chunks = [];
    for await (const chunk of audioStream) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": buffer.length.toString(),
      },
    });
  } catch (error: any) {
    console.error("Ses hatasi:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
