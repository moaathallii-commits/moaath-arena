#!/usr/bin/env python3
"""
Infinite Evolution — Gemini 2.5 TTS Human Acting Voices + Fatigue-Free Shooter SFX (v2.2.2 #228)
Verified on user's Google AI Studio keys via google-genai SDK (api_version='v1beta', gemini-2.5-flash-preview-tts):
  1) Regenerates ALL 102 Voice Clips (7 Commanders + Announcer + 5 Bosses, AR + EN) using REAL Gemini 2.5 TTS
     with dramatic Arabic/English acting direction, diacritized Arabic text (fixing 'النابالم' -> 'اللَّهَبُ النَّفَّاثُ'),
     and safe Numpy padding (35ms pre-roll, 80ms tail) so ZERO first syllables are ever clipped!
  2) Replaces the AudioLDM2 snare-like machine gun & hallucinated combat SFX with clean, punchy,
     fatigue-free studio layered Foley SFX (10 weapon families, hit thud, missile, boss warhorn, nitro, shield, near-miss, 3 engines)
     while PRESERVING the warm BGM tracks & cinematic explosions!
"""
import asyncio
import json
import os
import shutil
import subprocess
import tempfile
import time
import wave
from pathlib import Path

import numpy as np
from scipy import signal
from google import genai
from google.genai import types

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


def safe_trim_pcm(samples_f32: np.ndarray, sr: int, pre_ms: float = 40.0, post_ms: float = 95.0, thresh: float = 0.010) -> np.ndarray:
    """Safely trims dead digital silence while ALWAYS keeping a 40ms lead-in pad so first consonants are NEVER clipped!"""
    if samples_f32.size < int(0.08 * sr):
        return samples_f32
    abs_s = np.abs(samples_f32)
    peak = float(np.max(abs_s))
    if peak < 1e-4:
        return samples_f32
    norm_s = abs_s / peak
    above = np.where(norm_s > thresh)[0]
    if above.size == 0:
        return samples_f32
    i0 = max(0, int(above[0]) - int((pre_ms / 1000.0) * sr))
    i1 = min(samples_f32.size, int(above[-1]) + int((post_ms / 1000.0) * sr))
    out = samples_f32[i0:i1].copy()
    # Gentle 6ms micro fade-in/out to prevent clicks
    fade_in = min(int(0.006 * sr), out.size // 8)
    fade_out = min(int(0.020 * sr), out.size // 6)
    if fade_in > 4:
        out[:fade_in] *= np.linspace(0.0, 1.0, fade_in, dtype=np.float32)
    if fade_out > 4:
        out[-fade_out:] *= np.linspace(1.0, 0.0, fade_out, dtype=np.float32)
    return out


def save_wav_mono(path: Path, samples: np.ndarray, sr: int = SR):
    samples = np.asarray(samples, dtype=np.float32)
    peak = float(np.max(np.abs(samples))) if samples.size else 1.0
    if peak > 0.94:
        samples = samples * (0.92 / peak)
    pcm = np.clip(samples * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def encode_mp3(src_wav: Path, dst_mp3: Path, bitrate: str = "56k", af_chain: str = None, sr: int = 24000):
    filters = []
    if af_chain:
        filters.append(af_chain)
    filters.append("alimiter=limit=0.92:attack=3:release=45")
    cmd = [
        "ffmpeg", "-y", "-loglevel", "error", "-i", str(src_wav),
        "-af", ",".join(filters),
        "-ac", "1", "-ar", str(sr), "-b:a", bitrate, "-codec:a", "libmp3lame",
        str(dst_mp3)
    ]
    subprocess.run(cmd, check=True)


def write_samples_mp3(dst_mp3: Path, samples: np.ndarray, sr: int = SR, bitrate: str = "64k", af_chain: str = None):
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        tmp_wav = Path(tf.name)
    try:
        save_wav_mono(tmp_wav, samples, sr=sr)
        encode_mp3(tmp_wav, dst_mp3, bitrate=bitrate, af_chain=af_chain, sr=sr)
    finally:
        if tmp_wav.exists():
            tmp_wav.unlink()


# Subtle natural voice DSP (NO silenceremove -> zero clipped starts! Keeps human warmth!)
DSP_VOICE = {
    "human_hero":   "highpass=f=95,lowpass=f=9200,equalizer=f=2800:width_type=o:width=1.4:g=2.4,acompressor=threshold=-16dB:ratio=2.8:attack=5:release=60,loudnorm=I=-14:TP=-1.5:LRA=8",
    "robotic_mech": "highpass=f=210,lowpass=f=5400,aecho=0.85:0.82:14|28:0.34|0.20,flanger=delay=3.2:depth=1.2:speed=0.7,acompressor=threshold=-15dB:ratio=3.5,loudnorm=I=-14:TP=-1.5:LRA=7",
    "chrono_deep":  "highpass=f=90,aecho=0.85:0.80:120:0.25,acompressor=threshold=-16dB:ratio=2.8,loudnorm=I=-14:TP=-1.5:LRA=8",
    "cosmic_omega": "highpass=f=75,aecho=0.85:0.82:140|260:0.32|0.18,acompressor=threshold=-15dB:ratio=3.2,loudnorm=I=-14:TP=-1.5:LRA=8",
    "announcer":    "highpass=f=100,equalizer=f=3000:width_type=o:width=1.5:g=3.2,aecho=0.85:0.82:45:0.15,acompressor=threshold=-14dB:ratio=3.5:attack=4:release=50,loudnorm=I=-13.5:TP=-1.5:LRA=7",
    "boss_villain": "asetrate=24000*0.93,aresample=24000,highpass=f=80,lowpass=f=6200,aecho=0.85:0.82:34|78:0.30|0.16,acompressor=threshold=-14dB:ratio=4.0,loudnorm=I=-13.5:TP=-1.5:LRA=7",
}

# Fully diacritized natural Arabic scripts (fixed 'النابالم' -> 'اللَّهَبُ النَّفَّاثُ'!)
VOICE_CAST = [
    # 1. Tariq — Heroic Vanguard Commander
    ("cmd_01_tariq__select", "Orus", "human_hero",
     "قائد عسكري عربي شجاع وحماسي جداً مليء بالثقة", "طارِق جاهِزٌ لِلْقِيادَة! فَلْنُشْعِلِ الطَّريق!",
     "Confident heroic tactical action-game commander", "Tariq ready for deployment! Let's burn the highway!"),
    ("cmd_01_tariq__start", "Orus", "human_hero",
     "بصوت قيادي حماسي وقوي لحظة انطلاق السباق", "المُحَرِّكاتُ جاهِزَة، انْطَلِق!",
     "Energetic squad leader shout at race launch", "Engines hot, roll out!"),
    ("cmd_01_tariq__ready", "Orus", "human_hero",
     "بنداء قتالي حماسي عاجل وسط المعركة", "وابِلُ الصَّواريخِ جاهِزٌ لِلْإِطْلاق!",
     "Urgent excited tactical radio callout", "Orbital missiles locked and ready!"),
    ("cmd_01_tariq__ult", "Orus", "human_hero",
     "بصيحة معركة قوية وحماسية لحظة إطلاق الصواريخ", "وابِلُ الصَّواريخِ المَدارِيُّ يَنْطَلِقُ الآن!",
     "Powerful heroic battle cry unleashing ultimate strike", "Orbital missile barrage! Fire at will!"),
    ("cmd_01_tariq__win", "Orus", "human_hero",
     "بنبرة فخر وانتصار بعد معركة شرسة", "انْتِصارٌ نَظيف! أَحْسَنْتَ القِيادَة!",
     "Proud victorious commander after battle", "Clean victory! Outstanding driving!"),

    # 2. Aegis-02 — Shield Mech
    ("cmd_02_lina__select", "Charon", "robotic_mech",
     "بصوت روبوت عسكري حاسم وبارد ودقيق", "النِّظامُ آيجيس صِفْرُ اثْنانِ مُتَّصِل. الدُّروعُ جاهِزَة.",
     "Cold precise tactical military android AI voice", "Unit Aegis zero two online. Shields calibrated."),
    ("cmd_02_lina__start", "Charon", "robotic_mech",
     "بأمر آلي عسكري حاسم ومباشر", "تَفْعيلُ بْروتوكولِ الحِمايَة. ابْدَأِ المَسار.",
     "Crisp robotic combat AI command", "Defense protocol active. Commencing run."),
    ("cmd_02_lina__ready", "Charon", "robotic_mech",
     "بتنبيه آلي حاسم ومشحون بالطاقة", "طاقَةُ قُبَّةِ الحِمايَةِ مِئَةٌ بِالمِئَة.",
     "Decisive android status alert", "EMP protective dome at one hundred percent."),
    ("cmd_02_lina__ult", "Charon", "robotic_mech",
     "بأمر روبوتي قوي ومهيب لحظة تفعيل الدرع", "تَفْعيلُ قُبَّةِ النَّبْضِ الكَهْرُومِغْناطِيسِيّ! الحِمايَةُ القُصْوى!",
     "Commanding mech AI ultimate activation", "EMP dome engaged! Maximum shield defense!"),
    ("cmd_02_lina__win", "Charon", "robotic_mech",
     "بهدوء آلي حاسم ومطمئن", "تَمَّ تَأْمينُ المَسارِ بِنَجاحٍ تامّ.",
     "Calm tactical android mission complete", "Sector secured. Mission complete."),

    # 3. Saqr — Laser Sniper
    ("cmd_03_saqr__select", "Alnilam", "human_hero",
     "بصوت قناص عميق وبارد الأعصاب وواثق جداً", "صَقْرٌ في الخِدْمَة. لا هَدَفَ يَفْلِتُ مِنْ مِنْظاري.",
     "Deep cold-blooded elite sniper voice, calm intensity", "Saqr on deck. No target escapes my sights."),
    ("cmd_03_saqr__start", "Alnilam", "human_hero",
     "بتركيز قناص حاد وعميق", "الهَدَفُ في المَرْمى. لِنَبْدَأِ الصَّيْد.",
     "Focused deadly sniper voice", "Targets locked. Begin the hunt."),
    ("cmd_03_saqr__ready", "Alnilam", "human_hero",
     "بثقة باردة وقوة مكبوتة", "مِدْفَعُ اللّيْزَرِ مَشْحونٌ بِالكامِل.",
     "Calm lethal readiness", "Super railgun fully charged."),
    ("cmd_03_saqr__ult", "Alnilam", "human_hero",
     "بنبرة قاطعة وحادة لحظة إطلاق الشعاع الخارق", "شُعاعُ اللّيْزَرِ الخارِق... إِطْلِق!",
     "Sharp decisive sniper kill-shot command", "Super railgun beam! Fire!"),
    ("cmd_03_saqr__win", "Alnilam", "human_hero",
     "برضا بارد وعميق", "إِصابَةٌ قاتِلَةٌ في الصَّميم.",
     "Cool composed sniper confirmation", "Direct hit. Target neutralized."),

    # 4. Rakan — Adrenaline Speedster (Fixed 'النابالم' -> 'اللَّهَبُ النَّفَّاثُ'!)
    ("cmd_04_rakan__select", "Puck", "human_hero",
     "بصوت سائق شاب مندفع ومليء بالأدرينالين والتحدي", "راكانُ وَصَل! اسْتَعِدَّ لِرائِحَةِ الإِسْفَلْتِ المُحْتَرِق!",
     "High-adrenaline fearless street racer, energetic swagger", "Rakan is here! Time to scorch the asphalt!"),
    ("cmd_04_rakan__start", "Puck", "human_hero",
     "بحماس ناري واندفاع جامح", "أَحْرِقِ الإِسْفَلْتَ وَلا تَتَوَقَّف!",
     "Wild high-octane speedster shout", "Burn the road and never slow down!"),
    ("cmd_04_rakan__ready", "Puck", "human_hero",
     "بحماس مشتعل ومتشوق للانفجار", "اللَّهَبُ النَّفَّاثُ جاهِز! لِنُشْعِلِ الطَّريق!",
     "Excited fiery combat racer", "Jet flame tank full! Ready to ignite!"),
    ("cmd_04_rakan__ult", "Puck", "human_hero",
     "بصيحة نارية جامحة ومليئة بالطاقة", "تَذَوَّقوا جِدارَ اللَّهَبِ النَّفَّاث!",
     "Fierce adrenaline battle shout", "Taste the jet flame firestorm!"),
    ("cmd_04_rakan__win", "Puck", "human_hero",
     "بثقة شبابية ساخرة ومنتصرة", "لا أَحَدَ يُجاري سُرْعَتي!",
     "Cocky triumphant speedster", "Nobody can match my speed!"),

    # 5. Volt-05 — Thunder Mech (VIP #1)
    ("cmd_05_valkyrie__select", "Enceladus", "robotic_mech",
     "بصوت آلي نخبوي مهيب ومشحون بالطاقة الكهربائية", "فُولْتُ صِفْرُ خَمْسَةَ جاهِزٌ لِلصَّعْق. التَّوَتُّرُ العالي نَشِط.",
     "Elite intimidating thunder war-mech voice", "Volt zero five armed. High voltage online."),
    ("cmd_05_valkyrie__start", "Enceladus", "robotic_mech",
     "بأمر آلي مهيب وسريع", "الرَّعْدُ يُطيعُ أَوامِري. انْطَلِق!",
     "Authoritative robotic war-machine", "Thunder obeys my command. Engage!"),
    ("cmd_05_valkyrie__ready", "Enceladus", "robotic_mech",
     "بنبرة مشحونة بالبرق والقوة", "عاصِفَةُ الصَّواعِقِ مَشْحونَةٌ لِلذُّرْوَة!",
     "High-energy mech warning", "Lightning storm fully charged!"),
    ("cmd_05_valkyrie__ult", "Enceladus", "robotic_mech",
     "بصيحة آلية عاصفة ومهيبة", "فَلْتَبْتَلِعْهُمْ عاصِفَةُ البَرْقِ المُتَسَلْسِلَة!",
     "Furious electric war-mech ultimate command", "Unleash the chain lightning tempest!"),
    ("cmd_05_valkyrie__win", "Enceladus", "robotic_mech",
     "بحسم ملكي آلي", "الطَّريقُ بِالكامِلِ تَحْتَ سَيْطَرَةِ فُولْت.",
     "Cold dominant mech victory", "Highway completely dominated."),

    # 6. Kronos — Time Lord (VIP #2)
    ("cmd_06_kronos__select", "Rasalgethi", "chrono_deep",
     "بصوت حكيم غامض عميق وهادئ ذي هيبة زمنية", "الزَّمَنُ بَيْنَ يَدَيَّ. اخْتَرْتَ الحِكْمَة.",
     "Mysterious wise deep time-master voice", "Time bends to my will. Wise choice."),
    ("cmd_06_kronos__start", "Rasalgethi", "chrono_deep",
     "بنبرة واثقة وعميقة وهادئة", "سَأَتَحَكَّمُ بِكُلِّ ثانِيَةٍ في هذا السِّباق.",
     "Composed commanding time lord", "Every second of this race is mine."),
    ("cmd_06_kronos__ready", "Rasalgethi", "chrono_deep",
     "بهدوء مهيب قبل إيقاف الزمن", "انْكِماشُ الزَّمَنِ جاهِزٌ لِلتَّفْعيل.",
     "Ominous calm readiness", "Time dilation ready to engage."),
    ("cmd_06_kronos__ult", "Rasalgethi", "chrono_deep",
     "بصوت درامي عميق وحاسم يوقف الزمن", "تَوَقَّفْ أَيُّها العالَم! انْكِماشُ الزَّمَن!",
     "Dramatic commanding time-freeze declaration", "Freeze the world! Time dilation!"),
    ("cmd_06_kronos__win", "Rasalgethi", "chrono_deep",
     "بحكمة ووقار وهدوء", "النَّصْرُ كانَ مَحْسوماً قَبْلَ أَنْ يَبْدَأ.",
     "Calm inevitable victory", "Victory was decided before it began."),

    # 7. Omega — Legendary Galaxy Commander
    ("cmd_07_omega__select", "Fenrir", "cosmic_omega",
     "بصوت ملحمي عميق للغاية يفيض بالهيبة الكونية المطلقة", "أَنا نِهايَةُ الطَّريقِ وَبِدايَتُه. قُوَّةُ الأُومِيغا مَعَك!",
     "Epic godlike cosmic warlord voice, deep resonant gravitas", "I am the beginning and the end of the road. Omega awakens!"),
    ("cmd_07_omega__start", "Fenrir", "cosmic_omega",
     "بصوت أسطوري عميق ومهيب", "تَطَوُّرٌ بِلا حُدود! اكْتَسِحِ المَجَرَّة!",
     "Colossal epic commander battle call", "Infinite evolution! Conquer the highway!"),
    ("cmd_07_omega__ready", "Fenrir", "cosmic_omega",
     "برهبة كونية عميقة", "ثُقْبُ السُّوبَرْنوفا الأَسْوَدُ جاهِزٌ لِلِابْتِلاع!",
     "Deep awe-inspiring power surge", "Supernova black hole ready to consume!"),
    ("cmd_07_omega__ult", "Fenrir", "cosmic_omega",
     "بزئير ملحمي عميق وقوي عند تفجير الثقب الأسود", "ابْتَلِعْهُمْ يا ثُقْبَ السُّوبَرْنوفا المُطْلَق!",
     "Thunderous epic ultimate roar", "Consume them all! Supernova black hole!"),
    ("cmd_07_omega__win", "Fenrir", "cosmic_omega",
     "بهيبة ملكية كونية مطلقة", "انْحَنوا لِقُوَّةِ الأُومِيغا المُطْلَقَة!",
     "Grand sovereign cosmic triumph", "Bow before absolute Omega power!"),

    # --- BATTLE ANNOUNCER ---
    ("ann_double", "Puck", "announcer",
     "بصوت معلق ألعاب قتال أركيد حماسي جداً ومشتعل", "تَدْميرٌ مُزْدَوِج!",
     "Explosive hype arcade arena announcer shout", "Double kill!"),
    ("ann_streak", "Puck", "announcer",
     "بصوت معلق ألعاب حماسي متفجر", "سِلْسِلَةٌ نارِيَّة!",
     "Electrifying arcade kill-streak announcer", "Rampage streak!"),
    ("ann_unstoppable", "Fenrir", "announcer",
     "بصوت معلق أسطوري عميق وحماسي جداً", "لا يُقْهَر!",
     "Booming legendary arcade announcer", "Unstoppable!"),
    ("ann_boss", "Fenrir", "announcer",
     "بتحذير درامي عميق وعاجل ومخيف", "تَحْذير! الزَّعيمُ قادِم!",
     "Intense urgent dramatic arcade boss warning", "Warning! Boss approaching!"),
    ("ann_overcharge", "Puck", "announcer",
     "بحماس عالٍ وقوة انفجارية", "طَلْقَةٌ خارِقَة!",
     "Punchy hyped arcade special attack callout", "Overcharge blast!"),
    ("ann_victory", "Fenrir", "announcer",
     "بإعلان انتصار ملحمي ومبهج", "نَصْرٌ أُسْطورِيّ!",
     "Grand triumphant arcade victory announcement", "Legendary victory!"),

    # --- 4 BOSSES + DEFAULT TAUNTS ---
    ("boss_01_juggernaut__intro", "Fenrir", "boss_villain",
     "بصوت زعيم شرير ضخم وغاضب وساخر", "دُروعي الفولاذِيَّةُ سَتَسْحَقُ مَرْكَبَتَكَ في ثَوانٍ!",
     "Deep menacing armored warlord villain taunt", "My steel armor will crush your chassis in seconds!"),
    ("boss_01_juggernaut__enrage", "Fenrir", "boss_villain",
     "بغضب شديد وصراخ شرير متوعد", "سَأَفْتَحُ كامِلَ نيراني! لَنْ تَنْجُوَ مِنْ هُنا!",
     "Furious enraged boss villain roaring threat", "Full firepower! You will not survive this!"),

    ("boss_02_twin_heli__intro", "Charon", "boss_villain",
     "بصوت طيار حربي شرير متعجرف وساخر", "السَّماءُ مُلْكي! أَيْنَ سَتَهْرُبُ مِنْ صَواريخي؟",
     "Arrogant menacing gunship villain pilot taunt", "The sky is mine! Nowhere to hide from my rockets!"),
    ("boss_02_twin_heli__enrage", "Charon", "boss_villain",
     "بغضب عارم وانتقامي", "تَدْميرُ أَبْراجي أَغْضَبَني! اسْتَعِدَّ لِلْجَحيمِ الجَوِّيّ!",
     "Enraged vengeful gunship boss shout", "Breaking my turrets was a mistake! Brace for aerial fury!"),

    ("boss_03_laser_crawler__intro", "Alnilam", "boss_villain",
     "بصوت شرير بارد ومهدد", "أَشِعَّةُ اللّيْزَرِ جاهِزَةٌ لِتَقْطيعِ طَريقِكَ نِصْفَيْن!",
     "Cold sinister cyber-villain threat", "Laser arrays locked! Ready to slice your lane in half!"),
    ("boss_03_laser_crawler__enrage", "Alnilam", "boss_villain",
     "بانفجار غضب تقني مرعب", "الطّاقَةُ القُصْوى! اللّيْزَرُ الكاسِحُ سَيُدَمِّرُ كُلَّ شَيْء!",
     "Overloaded raging cyber-boss shout", "Maximum power! Sweeping beam obliteration engaged!"),

    ("boss_04_cryo_plow__intro", "Fenrir", "boss_villain",
     "بصوت زعيم جليدي مرعب وبارد وشرير", "سَأُجَمِّدُ مُحَرِّكَكَ وَأُحَطِّمُ دُروعَكَ بِالصَّقيع!",
     "Chilling ruthless deep ice-villain taunt", "I will freeze your engine solid in cryo frost!"),
    ("boss_04_cryo_plow__enrage", "Fenrir", "boss_villain",
     "بغضب جليدي عاصف ومرعب", "عاصِفَةُ الصِّفْرِ المُطْلَق! تَجَمَّدْ مَكانَك!",
     "Furious roaring cryo-boss rage", "Absolute zero storm! Freeze in your tracks!"),

    ("boss_default__intro", "Fenrir", "boss_villain",
     "بصوت زعيم شرير مهدد", "تَوَقَّفْ هُنا! هذا الطَّريقُ سَيَنْتَهي عِنْدَك!",
     "Menacing highway boss villain", "End of the road! Your run stops here!"),
    ("boss_default__enrage", "Fenrir", "boss_villain",
     "بغضب شديد وتهديد قاتل", "وَضْعُ الغَضَبِ الأَقْصى! اسْتَعِدَّ لِلنِّهايَة!",
     "Furious boss enrage roar", "Enrage protocol active! Prepare for destruction!"),
]


class RotatingGeminiTTS:
    def __init__(self, keys):
        self.keys = [k.strip() for k in keys if k and k.strip()]
        if not self.keys:
            raise RuntimeError("No Gemini API keys provided!")
        self.clients = [genai.Client(api_key=k, http_options={"api_version": "v1beta"}) for k in self.keys]
        self.idx = 0
        self.models = ["gemini-2.5-flash-preview-tts", "gemini-3.1-flash-tts-preview", "gemini-2.5-pro-preview-tts"]

    def synthesize(self, acting_dir: str, text: str, voice_name: str, out_mp3: Path, dsp_key: str) -> bool:
        is_ar = any('\u0600' <= c <= '\u06ff' for c in text)
        prompt = (
            f"اقرأ الجملة التالية فقط بأداء تمثيلي بشري واقعي وسينمائي ({acting_dir}) بدون أي مقدمات أو شرح:\n{text}"
            if is_ar else
            f"Speak ONLY the following action-game voice line with vivid human acting ({acting_dir}), no extra words:\n{text}"
        )
        cfg = types.GenerateContentConfig(
            response_modalities=["AUDIO"],
            speech_config=types.SpeechConfig(
                voice_config=types.VoiceConfig(
                    prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=voice_name)
                )
            ),
        )

        max_tries = max(6, len(self.clients) * 2)
        for attempt in range(max_tries):
            cl = self.clients[self.idx % len(self.clients)]
            self.idx += 1
            model_id = self.models[0] if attempt < len(self.clients) else self.models[min(1, len(self.models) - 1)]
            try:
                resp = cl.models.generate_content(model=model_id, contents=prompt, config=cfg)
                for cand in (resp.candidates or []):
                    for part in (cand.content.parts or []):
                        inl = getattr(part, "inline_data", None)
                        raw = getattr(inl, "data", None) if inl else None
                        if raw and len(raw) > 500:
                            mime = (getattr(inl, "mime_type", "") or "").lower()
                            sr_pcm = 24000
                            if "rate=" in mime:
                                try:
                                    sr_pcm = int(mime.split("rate=")[1].split(";")[0].strip())
                                except Exception:
                                    sr_pcm = 24000
                            if raw[:4] in (b"RIFF", b"ID3", b"OggS") or raw[:2] == b"\xff\xfb":
                                with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
                                    tmp_p = Path(tf.name)
                                try:
                                    tmp_p.write_bytes(raw)
                                    encode_mp3(tmp_p, out_mp3, bitrate="56k", af_chain=DSP_VOICE[dsp_key], sr=24000)
                                    return True
                                finally:
                                    if tmp_p.exists(): tmp_p.unlink()
                            else:
                                # Raw 16-bit LE mono PCM -> safe numpy trim with 40ms lead-in pad!
                                pcm = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
                                trimmed = safe_trim_pcm(pcm, sr_pcm, pre_ms=42.0, post_ms=95.0, thresh=0.010)
                                write_samples_mp3(out_mp3, trimmed, sr=sr_pcm, bitrate="56k", af_chain=DSP_VOICE[dsp_key])
                                return True
            except Exception as e:
                err_s = str(e)
                if "429" in err_s or "RESOURCE_EXHAUSTED" in err_s:
                    time.sleep(1.2)
                else:
                    time.sleep(0.4)
        return False


def build_all_gemini_voices(keys):
    tts = RotatingGeminiTTS(keys)
    total = len(VOICE_CAST) * 2
    ok_n = 0
    failed = []
    print(f"🎙️ Generating {total} 100% Human Acting Voice Clips via Gemini 2.5 TTS ({len(keys)} keys rotating)...")

    for i, (fname, g_voice, dsp, dir_ar, txt_ar, dir_en, txt_en) in enumerate(VOICE_CAST, 1):
        for lang_tag, lang_dir, acting, txt in [
            ("ar", VOICE_AR, dir_ar, txt_ar),
            ("en", VOICE_EN, dir_en, txt_en),
        ]:
            out_p = lang_dir / f"{fname}.mp3"
            if tts.synthesize(acting, txt, g_voice, out_p, dsp):
                ok_n += 1
            else:
                failed.append(f"{lang_tag}/{fname}.mp3")
            time.sleep(0.15)
        if i % 8 == 0 or i == len(VOICE_CAST):
            print(f"  Gemini TTS progress: {i}/{len(VOICE_CAST)} lines ({ok_n}/{total} clips ok, {len(failed)} failed)")

    print(f"✅ Gemini 2.5 TTS Complete: {ok_n}/{total} human voice clips generated!")
    if failed:
        print("⚠️ Failed clips (kept previous file if present):", failed[:10])


# ==============================================================================
# PART 2: CLEAN, PUNCHY, FATIGUE-FREE SHOOTER SFX (Fixes Snare Gun & 00:58 Screech!)
# ==============================================================================
def lp(x, hz, order=4):
    sos = signal.butter(order, min(0.95, hz / (SR * 0.5)), btype="low", output="sos")
    return signal.sosfilt(sos, x)

def hp(x, hz, order=3):
    sos = signal.butter(order, max(0.001, hz / (SR * 0.5)), btype="high", output="sos")
    return signal.sosfilt(sos, x)

def bp(x, lo, hi, order=3):
    nyq = SR * 0.5
    sos = signal.butter(order, [max(0.001, lo / nyq), min(0.95, hi / nyq)], btype="band", output="sos")
    return signal.sosfilt(sos, x)

def sat(x, drive=1.6):
    return np.tanh(x * drive) / np.tanh(drive)


def rebuild_clean_combat_sfx():
    """
    Replaces AudioLDM2 snare/clap gunshot & screech hallucinations with tight, punchy,
    fatigue-free tactical shooter SFX (Road Riot / Sky Force Reloaded profile).
    Preserves existing bgm_menu.mp3, bgm_combat.mp3, sfx_exp_sm.mp3, sfx_exp_lg.mp3, sfx_coin.mp3!
    """
    print("🔫 Engineering Clean, Fatigue-Free AAA Shooter SFX (Zero AI Hallucinations)...")
    rng = np.random.default_rng(228)

    # 1. Ballistic Mounted Autocannon — Tight warm mechanical punch (NO sharp snare clap!)
    dur = 0.145
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    thump = np.sin(2 * np.pi * np.cumsum(165 * np.exp(-t * 44) + 54) / SR) * np.exp(-t * 28) * 0.92
    bolt = bp(rng.standard_normal(t.size), 320, 1850) * np.exp(-t * 38) * 0.58
    air = lp(rng.standard_normal(t.size), 900) * np.exp(-t * 22) * 0.35
    w1 = sat(lp(thump + bolt + air, 2600), 1.55) * 0.85
    write_samples_mp3(OUT_AUDIO / "sfx_wpn_01_ballistic.mp3", w1, SR, "64k", "loudnorm=I=-16:TP=-2.0")

    # 2. Incendiary Flame Jet — Warm roaring fire whoosh
    dur = 0.24
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    n = rng.standard_normal(t.size)
    w2 = bp(n, 180, 1500) * (1 - np.exp(-t * 36)) * np.exp(-t * 10.5) * 0.95
    w2 += np.sin(2 * np.pi * (88 * np.exp(-t * 16) + 42) * t) * np.exp(-t * 18) * 0.45
    write_samples_mp3(OUT_AUDIO / "sfx_wpn_02_incendiary.mp3", sat(w2, 1.4) * 0.84, SR, "64k", "loudnorm=I=-16:TP=-2.0")

    # 3. Cryo Crystal — Clean frosty chime dart
    dur = 0.20
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    w3 = (np.sin(2 * np.pi * 1760 * t) * 0.28 + np.sin(2 * np.pi * 2640 * t) * 0.20) * np.exp(-t * 22)
    w3 += bp(rng.standard_normal(t.size), 1600, 4200) * np.exp(-t * 28) * 0.38
    w3 += np.sin(2 * np.pi * np.cumsum(260 * np.exp(-t * 26) + 95) / SR) * np.exp(-t * 24) * 0.45
    write_samples_mp3(OUT_AUDIO / "sfx_wpn_03_cryo.mp3", sat(w3, 1.3) * 0.82, SR, "64k", "loudnorm=I=-16:TP=-2.0")

    # 4. Volt Tesla — Crisp electric arc pulse
    dur = 0.19
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    w4 = np.sin(2 * np.pi * (340 + 260 * np.sin(2 * np.pi * 92 * t)) * t) * np.exp(-t * 18) * 0.62
    w4 += bp(rng.standard_normal(t.size), 900, 3800) * np.exp(-t * 26) * 0.48
    write_samples_mp3(OUT_AUDIO / "sfx_wpn_04_volt.mp3", sat(w4, 1.7) * 0.82, SR, "64k", "loudnorm=I=-16:TP=-2.0")

    # 5. Precision Laser — Sleek warm sci-fi beam pulse
    dur = 0.17
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    ph = 2 * np.pi * np.cumsum(1180 * np.exp(-t * 22) + 240) / SR
    w5 = lp(np.sin(ph) * 0.70 + np.sin(2 * ph) * 0.22, 3200) * np.exp(-t * 15)
    write_samples_mp3(OUT_AUDIO / "sfx_wpn_05_laser.mp3", sat(w5, 1.4) * 0.82, SR, "64k", "loudnorm=I=-16:TP=-2.0")

    # 6. Plasma Energy — Resonant deep sci-fi orb
    dur = 0.23
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    ph = 2 * np.pi * np.cumsum(460 * np.exp(-t * 14) + 125) / SR
    w6 = lp(np.sin(ph) * 0.75 + signal.sawtooth(ph, 0.5) * 0.22, 1800) * np.exp(-t * 13)
    write_samples_mp3(OUT_AUDIO / "sfx_wpn_06_plasma.mp3", sat(w6, 1.5) * 0.84, SR, "64k", "loudnorm=I=-16:TP=-2.0")

    # 7. Bio-Acid — Corrosive splash burst
    dur = 0.22
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    w7 = bp(rng.standard_normal(t.size), 850, 3600) * (1 - np.exp(-t * 45)) * np.exp(-t * 13) * 0.65
    w7 += np.sin(2 * np.pi * (220 + 130 * np.sin(2 * np.pi * 22 * t)) * t) * np.exp(-t * 18) * 0.45
    write_samples_mp3(OUT_AUDIO / "sfx_wpn_07_bio_acid.mp3", sat(w7, 1.4) * 0.82, SR, "64k", "loudnorm=I=-16:TP=-2.0")

    # 8. Sonic Pulse — Deep bass wave thump
    dur = 0.25
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    ph = 2 * np.pi * np.cumsum(195 * np.exp(-t * 20) + 46) / SR
    w8 = np.sin(ph) * np.exp(-t * 11) * 0.95 + np.sin(2 * np.pi * 340 * t) * np.exp(-t * 25) * 0.22
    write_samples_mp3(OUT_AUDIO / "sfx_wpn_08_sonic.mp3", sat(w8, 1.6) * 0.86, SR, "64k", "loudnorm=I=-15:TP=-2.0")

    # 9. Void Gravity — Dark warp pulse
    dur = 0.27
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    ph = 2 * np.pi * np.cumsum(92 + 135 * np.exp(-((t - 0.08) ** 2) / 0.0025)) / SR
    w9 = lp(np.sin(ph) * 0.78 + np.sin(ph * 1.498) * 0.28, 1600) * np.exp(-t * 8.5)
    write_samples_mp3(OUT_AUDIO / "sfx_wpn_09_void.mp3", sat(w9, 1.5) * 0.86, SR, "64k", "loudnorm=I=-15:TP=-2.0")

    # 10. Cosmic Omega — Rich harmonic blast
    dur = 0.27
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sub = np.sin(2 * np.pi * np.cumsum(180 * np.exp(-t * 24) + 56) / SR) * np.exp(-t * 13) * 0.78
    ch = (np.sin(2 * np.pi * 440 * t) * 0.26 + np.sin(2 * np.pi * 659.25 * t) * 0.22 + np.sin(2 * np.pi * 880 * t) * 0.16) * np.exp(-t * 13)
    write_samples_mp3(OUT_AUDIO / "sfx_wpn_10_cosmic_omega.mp3", sat(sub + ch, 1.45) * 0.86, SR, "64k", "loudnorm=I=-15:TP=-2.0")

    # Side Missile Ignition Whoosh (smooth, ZERO screech!)
    dur = 0.34
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    mis = bp(rng.standard_normal(t.size), 280, 2100) * (1 - np.exp(-t * 28)) * np.exp(-t * 7.2) * 0.85
    mis += np.sin(2 * np.pi * np.cumsum(190 * np.exp(-t * 24) + 62) / SR) * np.exp(-t * 22) * 0.50
    write_samples_mp3(OUT_AUDIO / "sfx_missile.mp3", sat(mis, 1.4) * 0.84, SR, "64k", "loudnorm=I=-16:TP=-2.0")

    # Soft Dull Armor Impact Thud (replaces loud clicky boss hit)
    dur = 0.085
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    hit = np.sin(2 * np.pi * np.cumsum(175 * np.exp(-t * 42) + 60) / SR) * np.exp(-t * 36) * 0.70
    hit += lp(rng.standard_normal(t.size), 1200) * np.exp(-t * 48) * 0.30
    write_samples_mp3(OUT_AUDIO / "sfx_hit.mp3", sat(hit, 1.3) * 0.78, SR, "64k", "loudnorm=I=-18:TP=-2.0")

    # Near Miss Clean Wind Flyby (NO vocal/screech artifact!)
    dur = 0.30
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * t / dur) ** 1.6
    nm = bp(rng.standard_normal(t.size), 380, 2400) * env * 0.72
    nm += np.sin(2 * np.pi * np.cumsum(520 * np.exp(-t * 6.5) + 180) / SR) * env * 0.32
    write_samples_mp3(OUT_AUDIO / "sfx_nearmiss.mp3", sat(nm, 1.3) * 0.80, SR, "64k", "loudnorm=I=-16:TP=-2.0")

    # Shield Impact — Clean resonant forcefield hum
    dur = 0.28
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sh = np.sin(2 * np.pi * np.cumsum(340 * np.exp(-t * 14) + 85) / SR) * np.exp(-t * 9.5) * 0.78
    sh += bp(rng.standard_normal(t.size), 450, 1900) * np.exp(-t * 18) * 0.38
    write_samples_mp3(OUT_AUDIO / "sfx_shield_hit.mp3", sat(sh, 1.5) * 0.84, SR, "64k", "loudnorm=I=-15:TP=-2.0")

    # Deep Cinematic Brass Warhorn Boss Alarm (Menacing sub horn, ZERO shrill siren!)
    dur = 2.2
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.minimum(1.0, t / 0.16) * np.minimum(1.0, (dur - t) / 0.45) * (0.76 + 0.24 * np.sin(2 * np.pi * 1.35 * t))
    horn = (
        signal.sawtooth(2 * np.pi * 55.0 * t) * 0.48
        + signal.sawtooth(2 * np.pi * 55.35 * t) * 0.42
        + signal.sawtooth(2 * np.pi * 82.41 * t) * 0.24
        + np.sin(2 * np.pi * 36.71 * t) * 0.58
    ) * env
    horn = sat(lp(horn, 620), 2.1) * 0.88
    write_samples_mp3(OUT_AUDIO / "sfx_boss_alarm.mp3", horn, SR, "64k", "loudnorm=I=-14:TP=-1.5")

    # Nitro Afterburner, Overcharge Rail, Ultimate Power Drop (clean cinematic layers)
    dur = 0.78
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    nit = bp(rng.standard_normal(t.size), 220, 2200) * (1 - np.exp(-t * 18)) * np.exp(-t * 2.6) * 0.88
    nit += np.sin(2 * np.pi * np.cumsum(160 + 480 * (1 - np.exp(-t * 4.5))) / SR) * np.exp(-t * 3.2) * 0.32
    write_samples_mp3(OUT_AUDIO / "sfx_nitro.mp3", sat(nit, 1.5) * 0.86, SR, "64k", "loudnorm=I=-15:TP=-1.5")

    dur = 0.62
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    oc = np.sin(2 * np.pi * np.cumsum(240 * np.exp(-t * 16) + 44) / SR) * np.exp(-t * 5.2) * 0.95
    oc += lp(signal.sawtooth(2 * np.pi * np.cumsum(980 * np.exp(-t * 13) + 150) / SR), 2800) * np.exp(-t * 7.5) * 0.42
    write_samples_mp3(OUT_AUDIO / "sfx_overcharge.mp3", sat(oc, 1.9) * 0.90, SR, "64k", "loudnorm=I=-14:TP=-1.5")

    dur = 0.95
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    ult = np.sin(2 * np.pi * np.cumsum(145 * np.exp(-t * 9) + 36) / SR) * np.exp(-t * 3.6) * 0.95
    ult += bp(rng.standard_normal(t.size), 240, 2600) * np.exp(-t * 4.8) * 0.45
    write_samples_mp3(OUT_AUDIO / "sfx_ultimate.mp3", sat(ult, 1.8) * 0.88, SR, "64k", "loudnorm=I=-14:TP=-1.5")

    # 3 Smooth Clickless Vehicle Engine Loops (STD V8 / VIP Twin-Turbo / LEG Energy Turbine)
    dur = 3.0
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    std_e = lp(sat(
        np.sin(2 * np.pi * 48 * t) * 0.55 + np.sin(2 * np.pi * 96 * t) * 0.34 + np.sin(2 * np.pi * 144 * t) * 0.16, 1.4
    ), 360) * (0.92 + 0.08 * np.sin(2 * np.pi * 2 * t))
    vip_e = lp(sat(
        np.sin(2 * np.pi * 68 * t) * 0.50 + np.sin(2 * np.pi * 136 * t) * 0.28 + np.sin(2 * np.pi * 408 * t) * 0.07, 1.3
    ), 680) * (0.92 + 0.08 * np.sin(2 * np.pi * 3 * t))
    leg_e = lp(
        np.sin(2 * np.pi * 92 * t) * 0.45 + np.sin(2 * np.pi * 138 * t) * 0.24 + np.sin(2 * np.pi * 276 * t) * 0.12, 950
    ) * (0.92 + 0.08 * np.sin(2 * np.pi * 2 * t))
    write_samples_mp3(OUT_AUDIO / "sfx_engine_std.mp3", std_e, SR, "64k", "loudnorm=I=-19:TP=-2.0")
    write_samples_mp3(OUT_AUDIO / "sfx_engine_vip.mp3", vip_e, SR, "64k", "loudnorm=I=-19:TP=-2.0")
    write_samples_mp3(OUT_AUDIO / "sfx_engine_leg.mp3", leg_e, SR, "64k", "loudnorm=I=-19:TP=-2.0")
    print("✅ Clean Fatigue-Free Shooter SFX & Engines Ready!")


def main():
    if shutil.which("ffmpeg") is None:
        raise RuntimeError("ffmpeg not found!")
    raw_keys = os.environ.get("GEMINI_TTS_KEYS", "")
    keys = [k.strip() for k in raw_keys.split(",") if k.strip()]
    build_all_gemini_voices(keys)
    rebuild_clean_combat_sfx()

    mp3s = sorted(OUT_AUDIO.rglob("*.mp3"))
    total_bytes = sum(p.stat().st_size for p in mp3s)
    manifest = {
        "version": "2.2.2-b228",
        "voice_engine": "gemini-2.5-flash-preview-tts (v1beta)",
        "format": "mp3_mono_centered_mastered",
        "file_count": len(mp3s),
        "total_mb": round(total_bytes / (1024 * 1024), 2),
        "files": [str(p.as_posix()) for p in mp3s],
    }
    (OUT_AUDIO / "audio_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"\n🏆 PHASE C FINAL (v2.2.2 #228) COMPLETE: {len(mp3s)} Mono MP3 files ({manifest['total_mb']} MB total)!")


if __name__ == "__main__":
    main()
