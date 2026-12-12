#!/usr/bin/env python3
"""
Infinite Evolution — AAA Studio Audio Upgrade (v2.2.1 #227)
1) Dramatic Acting Voices via Gemini 2.5 TTS (6-Key Auto-Rotation + Vertex/AIStudio Auto-Probe + Safe Edge-TTS Fallback)
   - True dramatic acting direction per Commander, Announcer, and Boss Villain (AR + EN)!
   - Distinct Gemini Voice Actors (Charon, Fenrir, Orus, Puck, Alnilam, Rasalgethi, Enceladus)
2) Studio Music Tracks (bgm_menu.mp3 & bgm_combat.mp3) via Meta MusicGen on Colab GPU
   - Seamless crossfade loops, zero harsh 8-bit square waves!
   - Warm Analog Dark-Synthwave fallback if run on CPU.
3) Realistic Foley / Sci-Fi Combat SFX & Engines via AudioLDM2 on Colab GPU
   - Deep Warhorn Boss Klaxon, Punchy Heavy Autocannon, Realistic Explosions, V8 / Twin-Turbo / Turbine Engines
   - High-grade analog-modeled fallback if run on CPU.
4) Pro Broadcast Mastering via ffmpeg (Mono Centered, -14 LUFS loudnorm, crisp mobile speaker EQ).
"""
import asyncio
import base64
import json
import os
import shutil
import subprocess
import tempfile
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path

import numpy as np
from scipy import signal

try:
    import torch
except ImportError:
    torch = None

try:
    import edge_tts
except ImportError:
    edge_tts = None

OUT_AUDIO = Path("assets/audio")
VOICE_AR = OUT_AUDIO / "voices" / "ar"
VOICE_EN = OUT_AUDIO / "voices" / "en"
for d in (OUT_AUDIO, VOICE_AR, VOICE_EN):
    d.mkdir(parents=True, exist_ok=True)

SR = 44100


# ==============================================================================
# MASTERING & LOOP UTILITIES (Mono Centered, -14 LUFS, Seamless Crossfade)
# ==============================================================================
def save_wav_mono(path: Path, samples: np.ndarray, sr: int = SR):
    samples = np.asarray(samples, dtype=np.float32)
    if samples.ndim > 1:
        samples = samples.mean(axis=0 if samples.shape[0] < samples.shape[1] else 1)
    peak = float(np.max(np.abs(samples))) if samples.size else 1.0
    if peak > 1e-6:
        samples = samples * (0.92 / max(peak, 0.92))
    pcm = np.clip(samples * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def make_seamless_loop(samples: np.ndarray, sr: int, xfade_sec: float = 1.6) -> np.ndarray:
    samples = np.asarray(samples, dtype=np.float32)
    xf = min(int(xfade_sec * sr), len(samples) // 4)
    if xf < 128:
        return samples
    head = samples[:xf]
    tail = samples[-xf:]
    fade_in = np.linspace(0.0, 1.0, xf, dtype=np.float32)
    fade_out = 1.0 - fade_in
    blended = head * fade_in + tail * fade_out
    return np.concatenate([blended, samples[xf:-xf]])


def master_to_mp3(src_path: Path, dst_mp3: Path, bitrate: str = "64k", af_chain: str = None, sr: int = 44100, trim_silence: bool = False):
    filters = []
    if af_chain:
        filters.append(af_chain)
    if trim_silence:
        filters.append("silenceremove=start_periods=1:start_threshold=-46dB:stop_periods=-1:stop_duration=0.18:stop_threshold=-46dB")
    # Loudness normalization + soft ceiling limiter for crystal clarity on Android phone speakers
    filters.append("alimiter=limit=0.92:attack=3:release=40")

    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", str(src_path), "-af", ",".join(filters),
           "-ac", "1", "-ar", str(sr), "-b:a", bitrate, "-codec:a", "libmp3lame", str(dst_mp3)]
    subprocess.run(cmd, check=True)


def write_mastered_samples(dst_mp3: Path, samples: np.ndarray, sr: int = SR, bitrate: str = "64k", af_chain: str = None, trim_silence: bool = False):
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        tmp_wav = Path(tf.name)
    try:
        save_wav_mono(tmp_wav, samples, sr=sr)
        master_to_mp3(tmp_wav, dst_mp3, bitrate=bitrate, af_chain=af_chain, sr=min(sr, 44100), trim_silence=trim_silence)
    finally:
        if tmp_wav.exists():
            tmp_wav.unlink()


# ==============================================================================
# PART 1: GEMINI 2.5 TTS DRAMATIC VOICE BANK (6-Key Rotation + Multi-Endpoint)
# ==============================================================================
DSP_VOICE = {
    "human_radio":  "highpass=f=140,lowpass=f=7600,equalizer=f=2600:width_type=o:width=1.4:g=3.0,acompressor=threshold=-16dB:ratio=3:attack=4:release=55",
    "robotic_mech": "highpass=f=240,lowpass=f=4800,aecho=0.85:0.82:16|32:0.38|0.22,flanger=delay=3.5:depth=1.3:speed=0.7,acompressor=threshold=-15dB:ratio=4",
    "chrono_deep":  "highpass=f=100,aecho=0.85:0.80:130:0.28,acompressor=threshold=-16dB:ratio=3",
    "cosmic_omega": "highpass=f=85,aecho=0.85:0.82:150|280:0.36|0.20,acompressor=threshold=-15dB:ratio=3.5",
    "announcer":    "highpass=f=120,equalizer=f=2800:width_type=o:width=1.5:g=4.0,aecho=0.85:0.82:55:0.18,acompressor=threshold=-14dB:ratio=4:attack=3:release=45",
    "boss_villain": "asetrate=24000*0.92,aresample=24000,highpass=f=90,lowpass=f=5400,aecho=0.85:0.82:38|88:0.36|0.20,acompressor=threshold=-14dB:ratio=4.5",
}

# Format: (filename, gemini_voice, edge_ar, edge_en, dsp_profile, acting_dir_ar, txt_ar, acting_dir_en, txt_en)
VOICE_CAST = [
    # 1. Tariq — Heroic Vanguard Commander
    ("cmd_01_tariq__select", "Orus", "ar-SA-HamedNeural", "en-US-GuyNeural", "human_radio",
     "بصوت قائد عسكري عربي شجاع وحماسي مليء بالثقة قبل المعركة", "طارق جاهز للقيادة! فلنشعل الطريق!",
     "Confident heroic tactical squad leader, intense action game voice", "Tariq ready for deployment! Let's burn the highway!"),
    ("cmd_01_tariq__start", "Orus", "ar-SA-HamedNeural", "en-US-GuyNeural", "human_radio",
     "بصوت قيادي حماسي وسريع لحظة انطلاق السباق القتالي", "المحركات جاهزة، انطلق!",
     "Energetic squad leader shout at race launch", "Engines hot, roll out!"),
    ("cmd_01_tariq__ready", "Orus", "ar-SA-HamedNeural", "en-US-GuyNeural", "human_radio",
     "بنبرة قتالية عاجلة ومليئة بالحماس وسط إطلاق النار", "وابل الصواريخ جاهز للإطلاق!",
     "Urgent excited tactical radio callout", "Orbital missiles locked and ready!"),
    ("cmd_01_tariq__ult", "Orus", "ar-SA-HamedNeural", "en-US-GuyNeural", "human_radio",
     "بصيحة قتالية قوية وحماسية لحظة إطلاق الضربة القاضية", "وابل الصواريخ المداري ينطلق الآن!",
     "Powerful heroic battle cry unleashing ultimate strike", "Orbital missile barrage! Fire at will!"),
    ("cmd_01_tariq__win", "Orus", "ar-SA-HamedNeural", "en-US-GuyNeural", "human_radio",
     "بفخر وابتسامة انتصار بعد معركة شرسة", "انتصار نظيف! أحسنت القيادة!",
     "Proud victorious commander after battle", "Clean victory! Outstanding driving!"),

    # 2. Aegis-02 — Decisive Shield Mech
    ("cmd_02_lina__select", "Charon", "ar-AE-HamdanNeural", "en-US-ChristopherNeural", "robotic_mech",
     "بصوت روبوت عسكري حاسم وبارد ومتزن بدقة آلية", "النظام آيجيس صفر اثنان متصل. الدروع جاهزة.",
     "Cold precise tactical military android AI voice", "Unit Aegis zero two online. Shields calibrated."),
    ("cmd_02_lina__start", "Charon", "ar-AE-HamdanNeural", "en-US-ChristopherNeural", "robotic_mech",
     "بنبرة آلية حاسمة ومباشرة", "تفعيل بروتوكول الحماية. ابدأ المسار.",
     "Crisp robotic combat AI command", "Defense protocol active. Commencing run."),
    ("cmd_02_lina__ready", "Charon", "ar-AE-HamdanNeural", "en-US-ChristopherNeural", "robotic_mech",
     "بتنبيه آلي حاسم ومشحون بالطاقة", "طاقة قبة النبض الكهرومغناطيسي مئة بالمئة.",
     "Decisive android status alert", "EMP protective dome at one hundred percent."),
    ("cmd_02_lina__ult", "Charon", "ar-AE-HamdanNeural", "en-US-ChristopherNeural", "robotic_mech",
     "بأمر روبوتي قوي ومهيب عند تفعيل الدرع", "تفعيل قبة النبض الكهرومغناطيسي! الحماية القصوى!",
     "Commanding mech AI ultimate activation", "EMP dome engaged! Maximum shield defense!"),
    ("cmd_02_lina__win", "Charon", "ar-AE-HamdanNeural", "en-US-ChristopherNeural", "robotic_mech",
     "بهدوء آلي حاسم", "تم تأمين المسار بنجاح تام.",
     "Calm tactical android mission complete", "Sector secured. Mission complete."),

    # 3. Saqr — Cold Sniper
    ("cmd_03_saqr__select", "Alnilam", "ar-EG-ShakirNeural", "en-GB-RyanNeural", "human_radio",
     "بصوت قناص عميق وبارد الأعصاب وواثق", "صقر في الخدمة. لا هدف يفلت من منظاري.",
     "Deep cold-blooded elite sniper voice, calm intensity", "Saqr on deck. No target escapes my sights."),
    ("cmd_03_saqr__start", "Alnilam", "ar-EG-ShakirNeural", "en-GB-RyanNeural", "human_radio",
     "بتركيز قناص حاد وعميق", "الهدف في المرمى. لنبدأ الصيد.",
     "Focused deadly sniper voice", "Targets locked. Begin the hunt."),
    ("cmd_03_saqr__ready", "Alnilam", "ar-EG-ShakirNeural", "en-GB-RyanNeural", "human_radio",
     "بثقة باردة وقوة مكبوتة", "مدفع الرايلغن مشحون بالكامل.",
     "Calm lethal readiness", "Super railgun fully charged."),
    ("cmd_03_saqr__ult", "Alnilam", "ar-EG-ShakirNeural", "en-GB-RyanNeural", "human_radio",
     "بنبرة قاطعة وحادة لحظة إطلاق الليزر الخارق", "شعاع الرايلغن الخارق! إطلق!",
     "Sharp decisive sniper kill-shot command", "Super railgun beam! Fire!"),
    ("cmd_03_saqr__win", "Alnilam", "ar-EG-ShakirNeural", "en-GB-RyanNeural", "human_radio",
     "برضا بارد وعميق", "إصابة قاتلة في الصميم.",
     "Cool composed sniper confirmation", "Direct hit. Target neutralized."),

    # 4. Rakan — Adrenaline Speedster
    ("cmd_04_rakan__select", "Puck", "ar-JO-TaimNeural", "en-US-EricNeural", "human_radio",
     "بصوت شاب مندفع ومليء بالأدرينالين والتحدي", "راكان وصل! استعد لرائحة الإسفلت المحترق!",
     "High-adrenaline fearless street racer, energetic swagger", "Rakan is here! Time to scorch the asphalt!"),
    ("cmd_04_rakan__start", "Puck", "ar-JO-TaimNeural", "en-US-EricNeural", "human_radio",
     "بحماس ناري واندفاع جامح", "احرق الإسفلت ولا تتوقف!",
     "Wild high-octane speedster shout", "Burn the road and never slow down!"),
    ("cmd_04_rakan__ready", "Puck", "ar-JO-TaimNeural", "en-US-EricNeural", "human_radio",
     "بحماس مشتعل ومتشوق للانفجار", "النابالم جاهز! لنشعل الجحيم!",
     "Excited fiery combat racer", "Napalm tank full! Ready to ignite!"),
    ("cmd_04_rakan__ult", "Puck", "ar-JO-TaimNeural", "en-US-EricNeural", "human_radio",
     "بصيحة نارية جامحة ومليئة بالطاقة", "تذوقوا جدار اللهب النفاث!",
     "Fierce adrenaline battle shout", "Taste the jet napalm firestorm!"),
    ("cmd_04_rakan__win", "Puck", "ar-JO-TaimNeural", "en-US-EricNeural", "human_radio",
     "بثقة شبابية ساخرة ومنتصرة", "لا أحد يجاري سرعتي!",
     "Cocky triumphant speedster", "Nobody can match my speed!"),

    # 5. Volt-05 — Thunder Mech (VIP #1)
    ("cmd_05_valkyrie__select", "Enceladus", "ar-QA-MoazNeural", "en-US-SteffanNeural", "robotic_mech",
     "بصوت آلي نخبوي مهيب ومشحون بالطاقة الكهربائية", "فولت صفر خمسة جاهز للصعق. التوتر العالي نشط.",
     "Elite intimidating thunder war-mech voice", "Volt zero five armed. High voltage online."),
    ("cmd_05_valkyrie__start", "Enceladus", "ar-QA-MoazNeural", "en-US-SteffanNeural", "robotic_mech",
     "بأمر آلي مهيب وسريع", "الرعد يطيع أوامري. انطلق!",
     "Authoritative robotic war-machine", "Thunder obeys my command. Engage!"),
    ("cmd_05_valkyrie__ready", "Enceladus", "ar-QA-MoazNeural", "en-US-SteffanNeural", "robotic_mech",
     "بنبرة مشحونة بالبرق والقوة", "عاصفة الصواعق مشحونة للذروة!",
     "High-energy mech warning", "Lightning storm fully charged!"),
    ("cmd_05_valkyrie__ult", "Enceladus", "ar-QA-MoazNeural", "en-US-SteffanNeural", "robotic_mech",
     "بصيحة آلية عاصفة ومهيبة", "فلتبتلعهم عاصفة البرق المتسلسلة!",
     "Furious electric war-mech ultimate command", "Unleash the chain lightning tempest!"),
    ("cmd_05_valkyrie__win", "Enceladus", "ar-QA-MoazNeural", "en-US-SteffanNeural", "robotic_mech",
     "بحسم ملكي آلي", "الطريق بالكامل تحت سيطرة فولت.",
     "Cold dominant mech victory", "Highway completely dominated."),

    # 6. Kronos — Time Lord (VIP #2)
    ("cmd_06_kronos__select", "Rasalgethi", "ar-SA-HamedNeural", "en-GB-RyanNeural", "chrono_deep",
     "بصوت حكيم غامض عميق وهادئ ذي هيبة زمنية", "الزمن بين يدي. اخترت الحكمة.",
     "Mysterious wise deep time-master voice", "Time bends to my will. Wise choice."),
    ("cmd_06_kronos__start", "Rasalgethi", "ar-SA-HamedNeural", "en-GB-RyanNeural", "chrono_deep",
     "بنبرة واثقة وعميقة وهادئة", "سأتحكم بكل ثانية في هذا السباق.",
     "Composed commanding time lord", "Every second of this race is mine."),
    ("cmd_06_kronos__ready", "Rasalgethi", "ar-SA-HamedNeural", "en-GB-RyanNeural", "chrono_deep",
     "بهدوء مهيب قبل إيقاف الزمن", "انكماش الزمن جاهز للتفعيل.",
     "Ominous calm readiness", "Time dilation ready to engage."),
    ("cmd_06_kronos__ult", "Rasalgethi", "ar-SA-HamedNeural", "en-GB-RyanNeural", "chrono_deep",
     "بصوت درامي عميق وحاسم يوقف الزمن", "توقف أيها العالم! انكماش الزمن!",
     "Dramatic commanding time-freeze declaration", "Freeze the world! Time dilation!"),
    ("cmd_06_kronos__win", "Rasalgethi", "ar-SA-HamedNeural", "en-GB-RyanNeural", "chrono_deep",
     "بحكمة ووقار وهدوء", "النصر كان محسوماً قبل أن يبدأ.",
     "Calm inevitable victory", "Victory was decided before it began."),

    # 7. Omega — Legendary Galaxy Commander
    ("cmd_07_omega__select", "Fenrir", "ar-EG-ShakirNeural", "en-US-AndrewNeural", "cosmic_omega",
     "بصوت ملحمي عميق للغاية يفيض بالهيبة الكونية المطلقة", "أنا نهاية الطريق وبدايته. قوة الأوميغا معك!",
     "Epic godlike cosmic warlord voice, deep resonant gravitas", "I am the beginning and the end of the road. Omega awakens!"),
    ("cmd_07_omega__start", "Fenrir", "ar-EG-ShakirNeural", "en-US-AndrewNeural", "cosmic_omega",
     "بصوت أسطوري عميق ومهيب", "تطور بلا حدود! اكتسح المجرة!",
     "Colossal epic commander battle call", "Infinite evolution! Conquer the highway!"),
    ("cmd_07_omega__ready", "Fenrir", "ar-EG-ShakirNeural", "en-US-AndrewNeural", "cosmic_omega",
     "برهبة كونية عميقة", "ثقب السوبرنوفا الأسود جاهز للابتلاع!",
     "Deep awe-inspiring power surge", "Supernova black hole ready to consume!"),
    ("cmd_07_omega__ult", "Fenrir", "ar-EG-ShakirNeural", "en-US-AndrewNeural", "cosmic_omega",
     "بزئير ملحمي عميق وقوي عند تفجير الثقب الأسود", "ابتلعهم يا ثقب السوبرنوفا المطلق!",
     "Thunderous epic ultimate roar", "Consume them all! Supernova black hole!"),
    ("cmd_07_omega__win", "Fenrir", "ar-EG-ShakirNeural", "en-US-AndrewNeural", "cosmic_omega",
     "بهيبة ملكية كونية مطلقة", "انحنوا لقوة الأوميغا المطلقة!",
     "Grand sovereign cosmic triumph", "Bow before absolute Omega power!"),

    # --- BATTLE ANNOUNCER (Explosive Arcade Arena Hype like Fastlane / Unreal Tournament!) ---
    ("ann_double", "Puck", "ar-SA-HamedNeural", "en-US-GuyNeural", "announcer",
     "بصوت معلق ألعاب قتال أركيد حماسي جداً ومشتعل", "تدمير مزدوج!",
     "Explosive hype arcade arena announcer shout", "Double kill!"),
    ("ann_streak", "Puck", "ar-SA-HamedNeural", "en-US-GuyNeural", "announcer",
     "بصوت معلق ألعاب حماسي متفجر", "سلسلة نارية!",
     "Electrifying arcade kill-streak announcer", "Rampage streak!"),
    ("ann_unstoppable", "Fenrir", "ar-SA-HamedNeural", "en-US-GuyNeural", "announcer",
     "بصوت معلق أسطوري عميق وحماسي جداً", "لا يُقهر!",
     "Booming legendary arcade announcer", "Unstoppable!"),
    ("ann_boss", "Fenrir", "ar-SA-HamedNeural", "en-US-GuyNeural", "announcer",
     "بتحذير درامي عميق وعاجل ومخيف", "تحذير! الزعيم قادم!",
     "Intense urgent dramatic arcade boss warning", "Warning! Boss approaching!"),
    ("ann_overcharge", "Puck", "ar-SA-HamedNeural", "en-US-GuyNeural", "announcer",
     "بحماس عالٍ وقوة انفجارية", "طلقة خارقة!",
     "Punchy hyped arcade special attack callout", "Overcharge blast!"),
    ("ann_victory", "Fenrir", "ar-SA-HamedNeural", "en-US-GuyNeural", "announcer",
     "بإعلان انتصار ملحمي ومبهج", "نصر أسطوري!",
     "Grand triumphant arcade victory announcement", "Legendary victory!"),

    # --- 4 BOSSES + DEFAULT VILLAIN TAUNTS ---
    ("boss_01_juggernaut__intro", "Fenrir", "ar-EG-ShakirNeural", "en-US-ChristopherNeural", "boss_villain",
     "بصوت زعيم شرير ضخم وغاضب وساخر", "دروعي الفولاذية ستسحق مركبتك في ثوان!",
     "Deep menacing armored warlord villain taunt", "My steel armor will crush your chassis in seconds!"),
    ("boss_01_juggernaut__enrage", "Fenrir", "ar-EG-ShakirNeural", "en-US-ChristopherNeural", "boss_villain",
     "بغضب شديد وصراخ شرير متوعد", "سأفتح كامل نيراني! لن تنجو من هنا!",
     "Furious enraged boss villain roaring threat", "Full firepower! You will not survive this!"),

    ("boss_02_twin_heli__intro", "Charon", "ar-AE-HamdanNeural", "en-GB-RyanNeural", "boss_villain",
     "بصوت طيار حربي شرير متعجرف وساخر", "السماء ملكي! أين ستهرب من صواريخي؟",
     "Arrogant menacing gunship villain pilot taunt", "The sky is mine! Nowhere to hide from my rockets!"),
    ("boss_02_twin_heli__enrage", "Charon", "ar-AE-HamdanNeural", "en-GB-RyanNeural", "boss_villain",
     "بغضب عارم وانتقامي", "تدمير أبراجي أغضبني! استعد للجحيم الجوي!",
     "Enraged vengeful gunship boss shout", "Breaking my turrets was a mistake! Brace for aerial fury!"),

    ("boss_03_laser_crawler__intro", "Alnilam", "ar-QA-MoazNeural", "en-US-SteffanNeural", "boss_villain",
     "بصوت شرير بارد ومهدد", "أشعة الليزر جاهزة لتقطيع طريقك نصفين!",
     "Cold sinister cyber-villain threat", "Laser arrays locked! Ready to slice your lane in half!"),
    ("boss_03_laser_crawler__enrage", "Alnilam", "ar-QA-MoazNeural", "en-US-SteffanNeural", "boss_villain",
     "بانفجار غضب تقني مرعب", "الطاقة القصوى! الليزر الكاسح سيدمر كل شيء!",
     "Overloaded raging cyber-boss shout", "Maximum power! Sweeping beam obliteration engaged!"),

    ("boss_04_cryo_plow__intro", "Fenrir", "ar-EG-ShakirNeural", "en-GB-RyanNeural", "boss_villain",
     "بصوت زعيم جليدي مرعب وبارد وشرير", "سأجمد محركك وأحطم دروعك بالصقيع!",
     "Chilling ruthless deep ice-villain taunt", "I will freeze your engine solid in cryo frost!"),
    ("boss_04_cryo_plow__enrage", "Fenrir", "ar-EG-ShakirNeural", "en-GB-RyanNeural", "boss_villain",
     "بغضب جليدي عاصف ومرعب", "عاصفة الصفر المطلق! تجمد مكانك!",
     "Furious roaring cryo-boss rage", "Absolute zero storm! Freeze in your tracks!"),

    ("boss_default__intro", "Fenrir", "ar-SA-HamedNeural", "en-US-ChristopherNeural", "boss_villain",
     "بصوت زعيم شرير مهدد", "توقف هنا! هذا الطريق سينتهي عندك!",
     "Menacing highway boss villain", "End of the road! Your run stops here!"),
    ("boss_default__enrage", "Fenrir", "ar-SA-HamedNeural", "en-US-ChristopherNeural", "boss_villain",
     "بغضب شديد وتهديد قاتل", "وضع الغضب الأقصى! استعد للنهاية!",
     "Furious boss enrage roar", "Enrage protocol active! Prepare for destruction!"),
]


class GeminiTTSClient:
    """Multi-key rotating Gemini 2.5 TTS client with automatic AI Studio + Vertex Express endpoint probing."""
    def __init__(self, keys):
        self.keys = [k.strip() for k in keys if k and k.strip()]
        self.key_idx = 0
        self.active_mode = None  # ('aistudio', model) or ('vertex', model)
        self.disabled = len(self.keys) == 0

    def _build_url(self, mode, model, key):
        if mode == "vertex":
            return f"https://aiplatform.googleapis.com/v1/publishers/google/models/{model}:generateContent?key={key}"
        return f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"

    def _post_tts(self, mode, model, key, prompt_text, voice_name):
        url = self._build_url(mode, model, key)
        payload = {
            "contents": [{"role": "user", "parts": [{"text": prompt_text}]}],
            "generationConfig": {
                "responseModalities": ["AUDIO"],
                "speechConfig": {
                    "voiceConfig": {
                        "prebuiltVoiceConfig": {"voiceName": voice_name}
                    }
                }
            }
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST"
        )
        with urllib.request.urlopen(req, timeout=45) as resp:
            data = json.loads(resp.read().decode("utf-8"))

        for cand in data.get("candidates", []):
            for part in cand.get("content", {}).get("parts", []):
                inline = part.get("inlineData") or part.get("inline_data")
                if inline and inline.get("data"):
                    raw = base64.b64decode(inline["data"])
                    mime = inline.get("mimeType") or inline.get("mime_type") or "audio/L16;codec=pcm;rate=24000"
                    return raw, mime
        return None, None

    def probe(self):
        if self.disabled:
            print("⚠️ No Gemini keys provided — will use fallback TTS.")
            return False
        key = self.keys[0]
        # AQ. keys are Vertex Express first; AIza keys are AI Studio first
        modes = [("vertex", "gemini-2.5-flash-preview-tts"), ("aistudio", "gemini-2.5-flash-preview-tts"),
                 ("vertex", "gemini-2.5-pro-preview-tts"), ("aistudio", "gemini-2.5-pro-preview-tts")]
        if key.startswith("AIza"):
            modes = [("aistudio", "gemini-2.5-flash-preview-tts"), ("vertex", "gemini-2.5-flash-preview-tts"),
                     ("aistudio", "gemini-2.5-pro-preview-tts")]
        for mode, model in modes:
            try:
                raw, mime = self._post_tts(mode, model, key, "Say enthusiastically: Ready!", "Orus")
                if raw and len(raw) > 500:
                    self.active_mode = (mode, model)
                    print(f"✅ Gemini TTS connected via [{mode} / {model}] ({len(self.keys)} keys ready, mime={mime})")
                    return True
            except urllib.error.HTTPError as e:
                body = e.read().decode("utf-8", errors="ignore")[:180]
                print(f"  probe [{mode}/{model}] -> HTTP {e.code}: {body}")
            except Exception as e:
                print(f"  probe [{mode}/{model}] -> {e}")
        print("⚠️ Gemini TTS probe could not reach a TTS-enabled model on these keys — falling back safely to Edge-TTS.")
        self.disabled = True
        return False

    def synthesize_to_mp3(self, acting_dir, text, voice_name, out_mp3: Path, dsp_key: str):
        if self.disabled or not self.active_mode:
            return False
        mode, model = self.active_mode
        prompt = f"اقرأ الجملة التالية بأداء تمثيلي سينمائي ({acting_dir}) بدون أي مقدمات أو شرح:\n{text}" if any('\u0600' <= c <= '\u06ff' for c in text) \
            else f"Deliver the following video game voice line with dramatic acting ({acting_dir}), speak ONLY the line:\n{text}"

        attempts = min(len(self.keys) * 2, 8)
        for _ in range(attempts):
            key = self.keys[self.key_idx % len(self.keys)]
            self.key_idx += 1
            try:
                raw, mime = self._post_tts(mode, model, key, prompt, voice_name)
                if not raw or len(raw) < 400:
                    continue
                with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
                    tmp_path = Path(tf.name)
                try:
                    ml = (mime or "").lower()
                    if "pcm" in ml or "l16" in ml or (not raw[:4] in (b"RIFF", b"ID3", b"OggS") and not raw[:2] == b"\xff\xfb"):
                        # Raw 24kHz 16-bit signed LE mono PCM from Gemini TTS -> wrap as WAV
                        sr_pcm = 24000
                        if "rate=" in ml:
                            try:
                                sr_pcm = int(ml.split("rate=")[1].split(";")[0].strip())
                            except Exception:
                                sr_pcm = 24000
                        with wave.open(str(tmp_path), "wb") as wf:
                            wf.setnchannels(1)
                            wf.setsampwidth(2)
                            wf.setframerate(sr_pcm)
                            wf.writeframes(raw)
                    else:
                        tmp_path.write_bytes(raw)
                    master_to_mp3(tmp_path, out_mp3, bitrate="48k", af_chain=DSP_VOICE[dsp_key], sr=24000, trim_silence=True)
                    return True
                finally:
                    if tmp_path.exists():
                        tmp_path.unlink()
            except urllib.error.HTTPError as e:
                if e.code in (429, 500, 503):
                    time.sleep(0.9)
                    continue
                if e.code in (400, 401, 403):
                    continue
            except Exception:
                time.sleep(0.5)
        return False


async def fallback_edge_voice(text, voice_name, fb_voice, out_mp3: Path, dsp_key: str):
    if edge_tts is None:
        return False
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tf:
        raw_mp3 = Path(tf.name)
    try:
        for v in (voice_name, fb_voice):
            try:
                await edge_tts.Communicate(text=text, voice=v, rate="+6%").save(str(raw_mp3))
                if raw_mp3.exists() and raw_mp3.stat().st_size > 800:
                    master_to_mp3(raw_mp3, out_mp3, bitrate="48k", af_chain=DSP_VOICE[dsp_key], sr=24000, trim_silence=True)
                    return True
            except Exception:
                continue
        return False
    finally:
        if raw_mp3.exists():
            raw_mp3.unlink()


async def build_aaa_voices(gemini_keys, force_regen=True):
    client = GeminiTTSClient(gemini_keys)
    gemini_ok = client.probe()
    gem_count = 0
    edge_count = 0
    total = len(VOICE_CAST) * 2
    print(f"🎙️ Generating {total} Dramatic AAA Voice Lines (AR + EN)...")

    for idx, (fname, g_voice, e_ar, e_en, dsp, dir_ar, txt_ar, dir_en, txt_en) in enumerate(VOICE_CAST, 1):
        for lang_dir, txt, acting, e_v, e_fb in [
            (VOICE_AR, txt_ar, dir_ar, e_ar, "ar-SA-HamedNeural"),
            (VOICE_EN, txt_en, dir_en, e_en, "en-US-GuyNeural"),
        ]:
            out_p = lang_dir / f"{fname}.mp3"
            if (not force_regen) and out_p.exists() and out_p.stat().st_size > 2000:
                continue
            ok = False
            if gemini_ok:
                ok = client.synthesize_to_mp3(acting, txt, g_voice, out_p, dsp)
                if ok:
                    gem_count += 1
                    time.sleep(0.18)  # gentle pacing across 6 keys
            if not ok:
                if await fallback_edge_voice(txt, e_v, e_fb, out_p, dsp):
                    edge_count += 1
        if idx % 10 == 0 or idx == len(VOICE_CAST):
            print(f"  Progress: {idx}/{len(VOICE_CAST)} lines (Gemini TTS: {gem_count}, Edge fallback: {edge_count})")
    print(f"✅ Voice Bank Ready -> Gemini TTS: {gem_count}, Edge Fallback: {edge_count} / {total}")


# ==============================================================================
# PART 2: AAA AI MUSIC (MusicGen on GPU) + WARM ANALOG SYNTHWAVE FALLBACK
# ==============================================================================
def build_aaa_music(has_gpu: bool):
    if has_gpu:
        try:
            print("🎵 Loading Meta MusicGen (facebook/musicgen-small) on GPU for AAA Studio BGM...")
            from transformers import AutoProcessor, MusicgenForConditionalGeneration
            device = "cuda"
            processor = AutoProcessor.from_pretrained("facebook/musicgen-small")
            model = MusicgenForConditionalGeneration.from_pretrained("facebook/musicgen-small").to(device)
            sr_mg = model.config.audio_encoder.sampling_rate

            tracks = [
                ("bgm_menu.mp3",
                 "dark cyberpunk luxury garage synthwave, warm analog sub bass, moody atmospheric pads, slow steady punchy electronic beat, sleek futuristic car showroom music, high production studio master, no vocals",
                 1000, "highpass=f=32,lowpass=f=12500,loudnorm=I=-15:TP=-1.5:LRA=9"),
                ("bgm_combat.mp3",
                 "high octane dark cyberpunk industrial action racing soundtrack, heavy distorted bass guitar, punchy cinematic drums, aggressive dark synthwave energy like Fastlane and Doom, driving fast tempo, studio mastered, no vocals",
                 1280, "highpass=f=35,lowpass=f=13500,loudnorm=I=-14:TP=-1.5:LRA=8"),
            ]
            for fn, prompt, max_toks, af in tracks:
                print(f"  🎼 Generating {fn} via MusicGen GPU...")
                inputs = processor(text=[prompt], padding=True, return_tensors="pt").to(device)
                with torch.no_grad():
                    wav = model.generate(**inputs, max_new_tokens=max_toks, do_sample=True, guidance_scale=3.2)
                arr = wav[0, 0].cpu().float().numpy()
                looped = make_seamless_loop(arr, sr_mg, xfade_sec=2.0)
                write_mastered_samples(OUT_AUDIO / fn, looped, sr=sr_mg, bitrate="112k", af_chain=af)
            del model, processor
            torch.cuda.empty_cache()
            print("✅ AAA MusicGen Studio BGM complete!")
            return True
        except Exception as e:
            print(f"⚠️ MusicGen GPU skipped ({e}) — using Warm Analog Dark Synthwave engine...")

    # High-grade Warm Analog Dark Synthwave Fallback (ZERO harsh 8-bit square waves!)
    print("🎵 Synthesizing Warm Analog Dark-Synthwave BGM (zero harsh 8-bit tones)...")
    rng = np.random.default_rng(777)

    def warm_bass(t, freq):
        s = (signal.sawtooth(2 * np.pi * freq * t) * 0.55
             + signal.sawtooth(2 * np.pi * (freq * 1.005) * t) * 0.35
             + np.sin(2 * np.pi * (freq * 0.5) * t) * 0.60)
        sos = signal.butter(4, min(0.9, 420 / (SR * 0.5)), btype="low", output="sos")
        return signal.sosfilt(sos, s)

    def warm_pad(t, freqs):
        out = np.zeros_like(t)
        for f in freqs:
            out += np.sin(2 * np.pi * f * t) * 0.35 + np.sin(2 * np.pi * (f * 1.004) * t) * 0.25
        sos = signal.butter(3, min(0.9, 1400 / (SR * 0.5)), btype="low", output="sos")
        return signal.sosfilt(sos, out)

    for fn, bpm, bars, roots in [
        ("bgm_menu.mp3", 96.0, 8, [36.71, 36.71, 29.14, 32.70]),
        ("bgm_combat.mp3", 124.0, 12, [36.71, 36.71, 29.14, 32.70, 36.71, 43.65, 32.70, 29.14]),
    ]:
        beat = 60.0 / bpm
        dur = bars * 4 * beat
        mix = np.zeros(int(SR * dur), dtype=np.float32)
        for b in range(bars):
            r = roots[b % len(roots)]
            t0 = b * 4 * beat
            i0 = int(t0 * SR)
            n_bar = int(4 * beat * SR)
            i1 = min(len(mix), i0 + n_bar)
            tb = np.linspace(0, (i1 - i0) / SR, i1 - i0, endpoint=False)
            # Lush dark pad chord (D minor / cinematic fifths)
            pad = warm_pad(tb, [r * 4, r * 6, r * 8 * 1.189]) * 0.24
            mix[i0:i1] += pad
            # Rolling dark analog bass pulse
            steps = 16 if bpm > 110 else 8
            step_s = (4 * beat) / steps
            for s in range(steps):
                si0 = int((t0 + s * step_s) * SR)
                sn = int(step_s * 0.92 * SR)
                si1 = min(len(mix), si0 + sn)
                ts = np.linspace(0, (si1 - si0) / SR, si1 - si0, endpoint=False)
                env = np.minimum(1.0, ts / 0.008) * np.exp(-ts * (6.5 if bpm > 110 else 3.8))
                mix[si0:si1] += warm_bass(ts, r * (2 if s % 4 == 2 else 1)) * env * 0.42
            # Deep cinematic kick & dark snare
            for k in range(4 if bpm > 110 else 2):
                ki0 = int((t0 + k * (beat if bpm > 110 else 2 * beat)) * SR)
                kn = int(0.18 * SR)
                ki1 = min(len(mix), ki0 + kn)
                tk = np.linspace(0, (ki1 - ki0) / SR, ki1 - ki0, endpoint=False)
                mix[ki0:ki1] += np.sin(2 * np.pi * np.cumsum(115 * np.exp(-tk * 32) + 38) / SR) * np.exp(-tk * 15) * 0.56
            for s_beat in (1.0, 3.0):
                si0 = int((t0 + s_beat * beat) * SR)
                sn = int(0.17 * SR)
                si1 = min(len(mix), si0 + sn)
                ts = np.linspace(0, (si1 - si0) / SR, si1 - si0, endpoint=False)
                sos_sn = signal.butter(3, [800 / (SR * 0.5), 4200 / (SR * 0.5)], btype="band", output="sos")
                mix[si0:si1] += signal.sosfilt(sos_sn, rng.standard_normal(len(ts))) * np.exp(-ts * 18) * (0.28 if bpm > 110 else 0.14)
        mix = make_seamless_loop(mix, SR, xfade_sec=1.5)
        write_mastered_samples(OUT_AUDIO / fn, mix, sr=SR, bitrate="112k",
                               af_chain="highpass=f=32,lowpass=f=8500,loudnorm=I=-15:TP=-1.5:LRA=9")
    return False


# ==============================================================================
# PART 3: AAA REALISTIC SFX & ENGINES (AudioLDM2 on GPU + Cinematic Fallback)
# ==============================================================================
SFX_AI_PROMPTS = [
    ("sfx_wpn_01_ballistic.mp3",    "heavy military mounted autocannon machine gun single punchy gunshot shot, realistic metallic mechanical recoil, deep bass thump, crisp clean recording", 2.5, 0.32, False),
    ("sfx_wpn_02_incendiary.mp3",   "flamethrower fiery burst ignition whoosh, roaring fire flame jet, cinematic combat sound effect", 2.5, 0.38, False),
    ("sfx_wpn_03_cryo.mp3",         "ice crystal frost shard firing shatter freeze chime sci-fi weapon sound effect", 2.5, 0.35, False),
    ("sfx_wpn_04_volt.mp3",         "high voltage electric tesla coil lightning arc zap snap crackle weapon sound effect", 2.5, 0.32, False),
    ("sfx_wpn_05_laser.mp3",        "futuristic sci-fi precision laser cannon pulse firing beam sound effect, punchy clean", 2.5, 0.28, False),
    ("sfx_wpn_06_plasma.mp3",       "heavy sci-fi plasma cannon energy bolt shot resonant deep blast sound effect", 2.5, 0.34, False),
    ("sfx_wpn_07_bio_acid.mp3",     "corrosive bio acid liquid venom splash sizzle weapon shot sound effect", 2.5, 0.32, False),
    ("sfx_wpn_08_sonic.mp3",        "deep bass sonic shockwave cannon pulse thump sci-fi weapon sound effect", 2.5, 0.38, False),
    ("sfx_wpn_09_void.mp3",         "dark sci-fi gravity void black hole energy warp cannon shot sound effect", 2.5, 0.40, False),
    ("sfx_wpn_10_cosmic_omega.mp3", "epic cosmic legendary energy cannon blast shimmering powerful sci-fi weapon shot", 2.5, 0.42, False),
    ("sfx_missile.mp3",             "military rocket missile launcher ignition whoosh firing sound effect", 2.5, 0.48, False),
    ("sfx_exp_sm.mp3",              "punchy action movie car explosion blast fiery debris boom sound effect", 2.5, 0.72, False),
    ("sfx_exp_lg.mp3",              "massive cinematic Hollywood truck bomb explosion huge deep sub bass boom shockwave", 3.5, 1.35, False),
    ("sfx_hit.mp3",                 "subtle dull metallic armor bullet impact thud on steel vehicle, short low volume", 2.5, 0.16, False),
    ("sfx_boss_alarm.mp3",          "deep terrifying cinematic sci-fi warhorn klaxon boss siren alarm like War of the Worlds brass horn", 4.0, 2.4, False),
    ("sfx_ultimate.mp3",            "epic sci-fi weapon supercharge power surge energy explosion bass drop cinematic", 3.0, 1.35, False),
    ("sfx_overcharge.mp3",          "heavy futuristic railgun electromagnetic cannon massive discharge blast", 2.5, 0.85, False),
    ("sfx_nitro.mp3",               "supercar nitro turbo boost jet afterburner ignition whoosh", 2.5, 1.05, False),
    ("sfx_shield_hit.mp3",          "sci-fi energy shield deflecting impact forcefield hit hum", 2.5, 0.42, False),
    ("sfx_nearmiss.mp3",            "fast sports car high speed highway flyby doppler whoosh", 2.5, 0.42, False),
    ("sfx_engine_std.mp3",          "sports car V8 engine steady highway driving rumble hum, smooth continuous", 5.0, 3.8, True),
    ("sfx_engine_vip.mp3",          "luxury twin turbo supercar engine smooth high-tech purr steady driving", 5.0, 3.8, True),
    ("sfx_engine_leg.mp3",          "futuristic sci-fi hover energy turbine hypercar steady low hum", 5.0, 3.8, True),
]


def trim_to_peak_window(arr: np.ndarray, sr: int, max_sec: float, is_loop: bool) -> np.ndarray:
    arr = np.asarray(arr, dtype=np.float32)
    if is_loop:
        target_n = min(len(arr), int(max_sec * sr))
        start = max(0, (len(arr) - target_n) // 2)
        seg = arr[start:start + target_n]
        return make_seamless_loop(seg, sr, xfade_sec=0.65)
    # Find loud onset near beginning so shot fires instantaneously at t=0ms!
    abs_a = np.abs(arr)
    peak = float(np.max(abs_a)) if len(abs_a) else 1.0
    if peak < 1e-5:
        return arr[:int(max_sec * sr)]
    idx = int(np.argmax(abs_a > peak * 0.14))
    start = max(0, idx - int(0.008 * sr))
    end = min(len(arr), start + int(max_sec * sr))
    seg = arr[start:end].copy()
    fade = min(len(seg) // 6, int(0.04 * sr))
    if fade > 8:
        seg[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
    return seg


def build_aaa_sfx(has_gpu: bool):
    if has_gpu:
        try:
            print("💥 Loading AudioLDM2 (cvssp/audioldm2) on GPU for AAA Realistic SFX & Engines...")
            from diffusers import AudioLDM2Pipeline
            pipe = AudioLDM2Pipeline.from_pretrained("cvssp/audioldm2", torch_dtype=torch.float16).to("cuda")
            neg = "low quality, distorted, human speech, talking, music, melody, singing, static hiss"
            sr_ldm = 16000
            for i, (fn, prompt, gen_dur, keep_dur, is_loop) in enumerate(SFX_AI_PROMPTS, 1):
                gen = torch.Generator("cuda").manual_seed(1000 + i)
                audio_out = pipe(
                    prompt,
                    negative_prompt=neg,
                    num_inference_steps=38,
                    audio_length_in_s=gen_dur,
                    generator=gen,
                ).audios[0]
                seg = trim_to_peak_window(audio_out, sr_ldm, keep_dur, is_loop)
                af = "highpass=f=35,loudnorm=I=-14:TP=-1.5:LRA=8" if not is_loop else "highpass=f=35,lowpass=f=2200,loudnorm=I=-18:TP=-2.0:LRA=6"
                write_mastered_samples(OUT_AUDIO / fn, seg, sr=sr_ldm, bitrate="64k", af_chain=af, trim_silence=False)
                if i % 6 == 0 or i == len(SFX_AI_PROMPTS):
                    print(f"  AudioLDM2 SFX progress: {i}/{len(SFX_AI_PROMPTS)}")
            del pipe
            torch.cuda.empty_cache()
            print("✅ AAA AudioLDM2 Realistic SFX & Engines complete!")
            return True
        except Exception as e:
            print(f"⚠️ AudioLDM2 GPU skipped ({e}) — upgrading key SFX with deep cinema DSP...")

    # Deep Cinema DSP Fallback for the two most critical SFX (Boss Warhorn + Dull Armor Hit)
    rng = np.random.default_rng(512)
    dur = 2.4
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Deep Cinematic Brass Warhorn (55Hz + 82.4Hz + 110Hz — menacing, NOT a shrill beep!)
    env = np.minimum(1.0, t / 0.18) * np.minimum(1.0, (dur - t) / 0.45) * (0.72 + 0.28 * np.sin(2 * np.pi * 1.25 * t))
    horn = (
        signal.sawtooth(2 * np.pi * 55.0 * t) * 0.50
        + signal.sawtooth(2 * np.pi * 55.4 * t) * 0.40
        + signal.sawtooth(2 * np.pi * 82.4 * t) * 0.25
        + np.sin(2 * np.pi * 36.7 * t) * 0.55
    ) * env
    sos = signal.butter(4, 680 / (SR * 0.5), btype="low", output="sos")
    horn = np.tanh(signal.sosfilt(sos, horn) * 2.2) * 0.88
    write_mastered_samples(OUT_AUDIO / "sfx_boss_alarm.mp3", horn, sr=SR, bitrate="64k", af_chain="loudnorm=I=-14:TP=-1.5")

    # Warm dull armor thud (replaces sharp metallic click on boss)
    th = np.linspace(0, 0.09, int(SR * 0.09), endpoint=False)
    thud = np.sin(2 * np.pi * np.cumsum(190 * np.exp(-th * 35) + 65) / SR) * np.exp(-th * 32) * 0.65
    thud += signal.sosfilt(signal.butter(3, 1400 / (SR * 0.5), btype="low", output="sos"), rng.standard_normal(len(th))) * np.exp(-th * 45) * 0.35
    write_mastered_samples(OUT_AUDIO / "sfx_hit.mp3", thud, sr=SR, bitrate="64k", af_chain="loudnorm=I=-16:TP=-2.0")
    return False


def main():
    if shutil.which("ffmpeg") is None:
        raise RuntimeError("ffmpeg not found!")

    raw_keys = os.environ.get("GEMINI_TTS_KEYS", "")
    gemini_keys = [k.strip() for k in raw_keys.split(",") if k.strip()]
    has_gpu = bool(torch is not None and torch.cuda.is_available())
    print(f"🎛️ Infinite Evolution AAA Audio Studio v2.2.1 | GPU={has_gpu} | Gemini Keys={len(gemini_keys)}")
    if not has_gpu:
        print("💡 ملاحظة: للحصول على أعلى جودة عالمية للموسيقى والمؤثرات (MusicGen + AudioLDM2)، اختر Runtime -> Change runtime type -> T4 GPU.")

    asyncio.run(build_aaa_voices(gemini_keys, force_regen=True))
    build_aaa_music(has_gpu)
    build_aaa_sfx(has_gpu)

    mp3s = sorted(OUT_AUDIO.rglob("*.mp3"))
    total_bytes = sum(p.stat().st_size for p in mp3s)
    manifest = {
        "version": "2.2.1-b227",
        "format": "mp3_mono_centered_mastered",
        "gpu_ai_audio": has_gpu,
        "file_count": len(mp3s),
        "total_mb": round(total_bytes / (1024 * 1024), 2),
        "files": [str(p.as_posix()) for p in mp3s],
    }
    (OUT_AUDIO / "audio_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"\n🏆 AAA AUDIO STUDIO v2.2.1 COMPLETE: {len(mp3s)} Mono MP3 files ({manifest['total_mb']} MB total)!")


if __name__ == "__main__":
    main()
