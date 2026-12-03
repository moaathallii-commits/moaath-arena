/**
 * Anvil Towers (أبراج السندان) — Gemini 2.5 Flash TTS Batch Voice Library Generator
 * Generates all 65 Legendary Blacksmith Arabic voice clips into assets/audio/blacksmith/{id}.wav
 *
 * Usage:
 *   GEMINI_API_KEY="YOUR_KEY" node scripts/generate_blacksmith_voices.mjs
 *   GEMINI_API_KEY="YOUR_KEY" node scripts/generate_blacksmith_voices.mjs --voice=Orus
 *
 * Features:
 * - Resumable: automatically skips existing .wav files
 * - Rate-limit friendly (1.4s delay between clips)
 * - Outputs standard 24kHz 16-bit mono WAV ready for zero-latency offline playback inside Capacitor APK & Web!
 */
import fs from "node:fs";
import path from "node:path";

const API_KEY = String(process.env.GEMINI_API_KEY || "").trim();
if (!API_KEY) {
  console.error("❌ Please provide GEMINI_API_KEY environment variable.");
  process.exit(1);
}

const voiceArg = process.argv.find((a) => a.startsWith("--voice="));
const VOICE_NAME = voiceArg ? voiceArg.split("=")[1].trim() : "Charon";
const OUT_DIR = path.join(process.cwd(), "assets", "audio", "blacksmith");
fs.mkdirSync(OUT_DIR, { recursive: true });

// Extract VOICE_LIBRARY directly from js/blacksmith_voice_engine.js so both stay 100% in sync
const engineSrc = fs.readFileSync(path.join(process.cwd(), "js", "blacksmith_voice_engine.js"), "utf8");
const m = engineSrc.match(/const VOICE_LIBRARY = (\{[\s\S]*?\n  \});/);
if (!m) {
  console.error("❌ Could not parse VOICE_LIBRARY from js/blacksmith_voice_engine.js");
  process.exit(1);
}
const VOICE_LIBRARY = new Function(`return (${m[1]});`)();
const allClips = Object.values(VOICE_LIBRARY).flat();

const STYLE_MAP = {
  celebrate: "بصوت حداد أسطوري عجوز خشن وعميق مملوء بالفخر والحماس:",
  stern: "بصوت حداد أسطوري عجوز خشن وحازم بنبرة تحذير مهيبة:",
  hammer: "بصوت حداد أسطوري خشن وعميق وهو يطرق السندان بقوة وعزم:",
  epic: "بصوت حداد أسطوري عجوز مهيب، خشن وعميق وواثق بنبرة حكيم محارب قديم:"
};

function pcmToWavBuffer(pcmBuf, sampleRate = 24000, numChannels = 1, bitsPerSample = 16) {
  const header = Buffer.alloc(44);
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmBuf.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcmBuf.length, 40);
  return Buffer.concat([header, pcmBuf]);
}

async function generateOne(clip) {
  const outPath = path.join(OUT_DIR, `${clip.id}.wav`);
  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 1000) {
    console.log(`⏭️  Skipped existing: ${clip.id}.wav`);
    return true;
  }

  const promptText = `${STYLE_MAP[clip.mood] || STYLE_MAP.epic} ${clip.text}`;
  const resp = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(API_KEY)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: VOICE_NAME }
            }
          }
        }
      })
    }
  );

  if (!resp.ok) {
    const errTxt = await resp.text().catch(() => "");
    console.error(`❌ Failed ${clip.id} (HTTP ${resp.status}): ${errTxt.slice(0, 160)}`);
    return false;
  }

  const data = await resp.json();
  const part = data?.candidates?.[0]?.content?.parts?.find((p) => p && p.inlineData && p.inlineData.data);
  if (!part) {
    console.error(`❌ No audio data returned for ${clip.id}`);
    return false;
  }

  const rawBuf = Buffer.from(part.inlineData.data, "base64");
  const mime = String(part.inlineData.mimeType || "audio/L16;codec=pcm;rate=24000");
  const rateMatch = mime.match(/rate=(\d+)/i);
  const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
  const wavBuf = (mime.toLowerCase().includes("pcm") || mime.toLowerCase().includes("l16"))
    ? pcmToWavBuffer(rawBuf, sampleRate)
    : rawBuf;

  fs.writeFileSync(outPath, wavBuf);
  console.log(`✅ Generated ${clip.id}.wav (${(wavBuf.length / 1024).toFixed(1)} KB)`);
  return true;
}

(async () => {
  console.log(`🔥 Generating ${allClips.length} Legendary Blacksmith voice clips via Gemini TTS (${VOICE_NAME})...`);
  let okCount = 0;
  for (const clip of allClips) {
    const ok = await generateOne(clip);
    if (ok) okCount++;
    await new Promise((r) => setTimeout(r, 1400));
  }
  console.log(`\n🎉 Done! ${okCount}/${allClips.length} clips ready in assets/audio/blacksmith/`);
})();
