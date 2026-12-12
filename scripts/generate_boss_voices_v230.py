#!/usr/bin/env python3
"""
Infinite Evolution — Phase D1 Boss Voice Studio (v2.3.0 #229)
Generates dramatic Arabic & English intro/enrage voices for the 10 new Campaign Bosses
(raid_boss_01_ignis + boss_05_drill_rig .. boss_13_omega_dreadnought = 40 Mono MP3 clips)
using proven google-genai SDK (v1beta, gemini-2.5-flash-preview-tts) + 6-key auto-rotation + safe 42ms Numpy trim.
Skips existing clips so all prior Commander / Announcer / Boss 01-04 voices remain untouched!
"""
import json
import os
import shutil
import subprocess
import tempfile
import time
import wave
from pathlib import Path

import numpy as np
from google import genai
from google.genai import types

OUT_AUDIO = Path("assets/audio")
VOICE_AR = OUT_AUDIO / "voices" / "ar"
VOICE_EN = OUT_AUDIO / "voices" / "en"
for d in (OUT_AUDIO, VOICE_AR, VOICE_EN):
    d.mkdir(parents=True, exist_ok=True)

DSP_BOSS = "asetrate=24000*0.93,aresample=24000,highpass=f=80,lowpass=f=6200,aecho=0.85:0.82:34|78:0.30|0.16,acompressor=threshold=-14dB:ratio=4.0,loudnorm=I=-13.5:TP=-1.5:LRA=7"
DSP_OMEGA = "asetrate=24000*0.88,aresample=24000,highpass=f=70,aecho=0.85:0.82:95|190:0.36|0.20,acompressor=threshold=-14dB:ratio=4.2,loudnorm=I=-13.5:TP=-1.5:LRA=7"

NEW_BOSS_LINES = [
    ("raid_boss_01_ignis__intro", "Fenrir", DSP_BOSS,
     "بصوت زعيم بركاني ضخم ومرعب وساخر", "مَصْنَعُ الصَّهارَةِ مَقْبَرَتُك! سَأُذيبُ مَرْكَبَتَكَ في الحِمَم!",
     "Deep menacing volcanic foundry warlord taunt", "The molten foundry is your grave! Your chassis will melt!"),
    ("raid_boss_01_ignis__enrage", "Fenrir", DSP_BOSS,
     "بزئير غضب ناري مرعب", "ثَوَرانُ المَصْنَعِ الكامِل! احْتَرِقْ حَتّى الرَّماد!",
     "Furious roaring fiery boss enrage", "Full foundry eruption! Burn to ashes!"),

    ("boss_05_drill_rig__intro", "Charon", DSP_BOSS,
     "بصوت قائد آلة حفر عملاقة غليظ ومتوعد", "مِثْقابي الفولاذِيُّ يَسْحَقُ الجِبال... وَمَرْكَبَتُكَ التّالِيَة!",
     "Heavy menacing industrial drill boss taunt", "My steel drill crushes mountains... and your car is next!"),
    ("boss_05_drill_rig__enrage", "Charon", DSP_BOSS,
     "بغضب عارم وصوت قوي", "سُرْعَةُ الحَفْرِ القُصْوى! سَأُمَزِّقُ هذا النَّفَقَ فَوْقَك!",
     "Enraged roaring tunnel drill boss", "Maximum drill overdrive! I will tear this tunnel apart!"),

    ("boss_06_heavy_gunship__intro", "Alnilam", DSP_BOSS,
     "بصوت قائد طائرة حربية شرير واثق وساخر", "المَدْرَجُ تَحْتَ حِصارِ القاذِفَةِ الثَّقيلَة! لا مَفَرَّ مِنَ القَصْف!",
     "Cold arrogant heavy gunship commander taunt", "Heavy gunship on approach! Nowhere to hide from my barrage!"),
    ("boss_06_heavy_gunship__enrage", "Alnilam", DSP_BOSS,
     "بأمر قصف غاضب وحاسم", "إِسْقاطُ كامِلِ الحُمولَةِ الحَرْبِيَّة! دَمارٌ شامِل!",
     "Furious airstrike boss command", "Dropping full payload! Total airstrike annihilation!"),

    ("boss_07_swamp_mech__intro", "Rasalgethi", DSP_BOSS,
     "بصوت آلي عميق وشرير ومخيف", "غابَةُ العَواصِفِ تَبْتَلِعُ الدُّخَلاء... وَحِمْضي سَيُذيبُ دُروعَك!",
     "Sinister deep swamp siege mech threat", "The storm jungle swallows intruders... my acid melts steel!"),
    ("boss_07_swamp_mech__enrage", "Rasalgethi", DSP_BOSS,
     "بغضب شرير حاد ومخيف", "السُّمومُ القُصْوى! لَنْ تَخْرُجَ مِنْ هذا المُسْتَنْقَعِ حَيّاً!",
     "Enraged toxic mech villain", "Maximum venom overload! You will never leave this swamp!"),

    ("boss_08_hydro_tank__intro", "Fenrir", DSP_BOSS,
     "بصوت قائد دبابة حصينة ضخم ومهيب", "السَّدُّ العِمْلاقُ حِصْني المَنيع! مَدافِعي سَتَجْرُفُكَ في لَحْظَة!",
     "Booming armored fortress tank commander", "The Mega Dam is my fortress! My cannons will wash you away!"),
    ("boss_08_hydro_tank__enrage", "Fenrir", DSP_BOSS,
     "بصيحة غضب حربية مدوية", "فَتْحُ بَوّاباتِ الطّوفانِ النّارِيّ! تَحَطَّمْ أَمامَ قُوَّتي!",
     "Thunderous enraged tank boss roar", "Floodgates of fire open! Shatter before my might!"),

    ("boss_09_scrap_rig__intro", "Puck", DSP_BOSS,
     "بصوت شرير مجنون وساخر ومندفع", "سَأَجْمَعُ حُطامَ مَرْكَبَتِكَ وَأُضيفُهُ إِلى قاطِرَتي!",
     "Manic ruthless wasteland raider boss", "I will weld your wreckage right onto my scrap rig!"),
    ("boss_09_scrap_rig__enrage", "Puck", DSP_BOSS,
     "بصراخ فوضوي غاضب", "تَدْميرٌ فَوْضَوِيٌّ شامِل! اسْحَقْ كُلَّ ما في الطَّريق!",
     "Wild furious wasteland boss shout", "Total wasteland chaos! Crush everything on the road!"),

    ("boss_10_isotope_carrier__intro", "Enceladus", DSP_BOSS,
     "بصوت تقني بارد ومهدد", "إِشْعاعُ المُفاعِلِ النَّوَوِيِّ سَيَقْضي عَلى أَنْظِمَتِكَ فَوْراً!",
     "Cold sinister nuclear reactor commander", "Reactor radiation will fry your systems in seconds!"),
    ("boss_10_isotope_carrier__enrage", "Enceladus", DSP_BOSS,
     "بتحذير غاضب ومشحون بالطاقة", "انْصِهارٌ نَوَوِيٌّ حَرِج! طاقَةُ المُفاعِلِ تَبْتَلِعُ الطَّريق!",
     "Overloaded raging nuclear boss", "Critical meltdown! Reactor core power unleashed!"),

    ("boss_11_sky_mothership__intro", "Charon", DSP_BOSS,
     "بصوت مهيب متعجرف وعميق", "فَوْقَ السَّحاب... أَنا سَيِّدُ السَّماءِ المُطْلَق!",
     "Grand arrogant sky citadel commander", "Above the clouds... I command the entire sky!"),
    ("boss_11_sky_mothership__enrage", "Charon", DSP_BOSS,
     "بغضب سماوي حاسم ومدوٍ", "مَدافِعُ السَّماءِ المَدارِيَّةُ بِكامِلِ طاقَتِها! السُّقوطُ حَتْمِيّ!",
     "Commanding furious mothership boss", "Sky citadel cannons at full power! Prepare to fall!"),

    ("boss_12_molten_walker__intro", "Fenrir", DSP_BOSS,
     "بصوت وحش بركاني عميق للغاية ومرعب", "خَرَجْتُ مِنْ قَلْبِ البُرْكانِ لِأُحَوِّلَ هذا الصَّدْعَ إِلى جَحيم!",
     "Colossal terrifying volcanic titan voice", "I rose from the volcano core to turn this rift into inferno!"),
    ("boss_12_molten_walker__enrage", "Fenrir", DSP_BOSS,
     "بزئير بركاني هادر", "نَهْرُ الحِمَمِ يَتَفَجَّرُ الآن! لا نَجاةَ مِنَ الصَّهارَة!",
     "Roaring molten lava boss rage", "Lava eruption unleashed! No escape from the magma!"),

    ("boss_13_omega_dreadnought__intro", "Fenrir", DSP_OMEGA,
     "بصوت زعيم نهائي أسطوري كوني عميق ومهيب للغاية", "لَقَدْ وَصَلْتَ إِلى حُدودِ المَجَرَّة... هُنا تَنْتَهي أُسْطورَتُكَ أَمامَ أُومِيغا!",
     "Godlike final cosmic dreadnought boss, awe-inspiring deep menace", "You reached the edge of the galaxy... your legend ends before Omega!"),
    ("boss_13_omega_dreadnought__enrage", "Fenrir", DSP_OMEGA,
     "بزئير نهائي كوني مرعب ومدوٍ", "بْروتوكولُ أُومِيغا المُطْلَق! سَأَمْحي وُجودَكَ مِنَ الفَضاء!",
     "Apocalyptic final boss cosmic enrage roar", "Absolute Omega protocol! Erasing you from orbit!"),
]


def safe_trim_pcm(samples_f32: np.ndarray, sr: int, pre_ms: float = 42.0, post_ms: float = 95.0) -> np.ndarray:
    if samples_f32.size < int(0.08 * sr):
        return samples_f32
    abs_s = np.abs(samples_f32)
    peak = float(np.max(abs_s))
    if peak < 1e-4:
        return samples_f32
    above = np.where((abs_s / peak) > 0.010)[0]
    if above.size == 0:
        return samples_f32
    i0 = max(0, int(above[0]) - int((pre_ms / 1000.0) * sr))
    i1 = min(samples_f32.size, int(above[-1]) + int((post_ms / 1000.0) * sr))
    out = samples_f32[i0:i1].copy()
    fi = min(int(0.006 * sr), out.size // 8)
    fo = min(int(0.020 * sr), out.size // 6)
    if fi > 4: out[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)
    if fo > 4: out[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)
    return out


def write_mp3(out_mp3: Path, samples: np.ndarray, sr: int, af_chain: str):
    peak = float(np.max(np.abs(samples))) if samples.size else 1.0
    if peak > 0.94:
        samples = samples * (0.92 / peak)
    pcm = np.clip(samples * 32767.0, -32768, 32767).astype(np.int16)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        tmp_wav = Path(tf.name)
    try:
        with wave.open(str(tmp_wav), "wb") as wf:
            wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(sr)
            wf.writeframes(pcm.tobytes())
        cmd = [
            "ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp_wav),
            "-af", f"{af_chain},alimiter=limit=0.92:attack=3:release=45",
            "-ac", "1", "-ar", "24000", "-b:a", "56k", "-codec:a", "libmp3lame",
            str(out_mp3)
        ]
        subprocess.run(cmd, check=True)
    finally:
        if tmp_wav.exists(): tmp_wav.unlink()


def main():
    if shutil.which("ffmpeg") is None:
        raise RuntimeError("ffmpeg not found!")
    keys = [k.strip() for k in os.environ.get("GEMINI_TTS_KEYS", "").split(",") if k.strip()]
    if not keys:
        raise RuntimeError("No GEMINI_TTS_KEYS provided!")

    clients = [genai.Client(api_key=k, http_options={"api_version": "v1beta"}) for k in keys]
    models = ["gemini-2.5-flash-preview-tts", "gemini-3.1-flash-tts-preview"]
    idx = 0
    ok_n = 0
    skipped = 0
    total = len(NEW_BOSS_LINES) * 2
    print(f"🎙️ Generating {total} New Phase D1 Boss Voice Clips via Gemini 2.5 TTS ({len(keys)} keys)...")

    for i, (fname, g_voice, dsp, dir_ar, txt_ar, dir_en, txt_en) in enumerate(NEW_BOSS_LINES, 1):
        for lang_dir, is_ar, acting, txt in [
            (VOICE_AR, True, dir_ar, txt_ar),
            (VOICE_EN, False, dir_en, txt_en),
        ]:
            out_p = lang_dir / f"{fname}.mp3"
            if out_p.exists() and out_p.stat().st_size > 2500:
                skipped += 1
                continue
            prompt = (
                f"اقرأ الجملة التالية فقط بأداء تمثيلي بشري واقعي وسينمائي ({acting}) بدون أي مقدمات أو شرح:\n{txt}"
                if is_ar else
                f"Speak ONLY the following video game boss line with dramatic human acting ({acting}), no extra words:\n{txt}"
            )
            cfg = types.GenerateContentConfig(
                response_modalities=["AUDIO"],
                speech_config=types.SpeechConfig(
                    voice_config=types.VoiceConfig(
                        prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=g_voice)
                    )
                ),
            )
            done = False
            for attempt in range(max(6, len(clients) * 2)):
                cl = clients[idx % len(clients)]
                idx += 1
                mid = models[0] if attempt < len(clients) else models[1]
                try:
                    resp = cl.models.generate_content(model=mid, contents=prompt, config=cfg)
                    for c in (resp.candidates or []):
                        for part in (c.content.parts or []):
                            inl = getattr(part, "inline_data", None)
                            raw = getattr(inl, "data", None) if inl else None
                            if raw and len(raw) > 500:
                                mime = (getattr(inl, "mime_type", "") or "").lower()
                                sr_pcm = 24000
                                if "rate=" in mime:
                                    try: sr_pcm = int(mime.split("rate=")[1].split(";")[0].strip())
                                    except Exception: sr_pcm = 24000
                                pcm = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
                                trimmed = safe_trim_pcm(pcm, sr_pcm)
                                write_mp3(out_p, trimmed, sr_pcm, dsp)
                                ok_n += 1
                                done = True
                                break
                        if done: break
                    if done: break
                except Exception as e:
                    time.sleep(1.1 if "429" in str(e) else 0.4)
            time.sleep(0.16)
        if i % 5 == 0 or i == len(NEW_BOSS_LINES):
            print(f"  Boss TTS progress: {i}/{len(NEW_BOSS_LINES)} lines (generated={ok_n}, skipped={skipped})")

    mp3s = sorted(OUT_AUDIO.rglob("*.mp3"))
    total_mb = round(sum(p.stat().st_size for p in mp3s) / (1024 * 1024), 2)
    manifest = {
        "version": "2.3.0-b229",
        "voice_engine": "gemini-2.5-flash-preview-tts (v1beta)",
        "format": "mp3_mono_centered_mastered",
        "file_count": len(mp3s),
        "total_mb": total_mb,
        "files": [str(p.as_posix()) for p in mp3s],
    }
    (OUT_AUDIO / "audio_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"\n🏆 PHASE D1 BOSS VOICES DONE: +{ok_n} new clips | Total audio bank: {len(mp3s)} MP3 ({total_mb} MB)!")


if __name__ == "__main__":
    main()
