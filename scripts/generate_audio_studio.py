#!/usr/bin/env python3
"""
Infinite Evolution — Phase C Studio Audio Generator (v2.2.0 #226)
Generates the complete Mono Centered compressed MP3 audio pack offline:
  1) 7 Commanders Voice Banks (AR + EN) via Edge-TTS + Authentic DSP (Robotic Aegis-02 & Volt-05, Chrono Echo, Cosmic Omega)
  2) Battle Announcer (AR + EN: Double Kill, Streak, Unstoppable, Boss Warning, Overcharge, Victory)
  3) Boss Taunt Voices (AR + EN: Intro & Enrage with menacing villain DSP)
  4) 10 Distinct Weapon Family Sound Signatures (Ballistic -> Cosmic Omega)
  5) 3 Seamless Vehicle Engine Loops (STD V8, VIP Twin-Turbo, LEG Energy Turbine)
  6) Upgraded Core Combat & UI SFX (Zero typewriter clicks!)
  7) 2 Full Studio Seamless Music Tracks (Hangar Synthwave + High-Octane Combat Cyber-Rock)
"""
import asyncio
import json
import math
import os
import shutil
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np
from scipy import signal

try:
    import edge_tts
except ImportError:
    edge_tts = None

SR = 44100
OUT_AUDIO = Path("assets/audio")
VOICE_AR = OUT_AUDIO / "voices" / "ar"
VOICE_EN = OUT_AUDIO / "voices" / "en"
for d in (OUT_AUDIO, VOICE_AR, VOICE_EN):
    d.mkdir(parents=True, exist_ok=True)


def save_wav_mono(path: Path, samples: np.ndarray, sr: int = SR):
    samples = np.asarray(samples, dtype=np.float32)
    peak = float(np.max(np.abs(samples))) if samples.size else 1.0
    if peak > 0.96:
        samples = samples * (0.94 / peak)
    pcm = np.clip(samples * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def encode_mp3_mono(src_path: Path, dst_mp3: Path, bitrate: str = "64k", af_filter: str = None, sr: int = 44100):
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", str(src_path)]
    filters = []
    if af_filter:
        filters.append(af_filter)
    # Trim dead silence at head/tail for snappy combat playback (skip for music/engine loops)
    if filters:
        cmd += ["-af", ",".join(filters)]
    cmd += ["-ac", "1", "-ar", str(sr), "-b:a", bitrate, "-codec:a", "libmp3lame", str(dst_mp3)]
    subprocess.run(cmd, check=True)


def write_synth_mp3(dst_mp3: Path, samples: np.ndarray, bitrate: str = "64k", sr: int = SR):
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        tmp_wav = Path(tf.name)
    try:
        save_wav_mono(tmp_wav, samples, sr=sr)
        encode_mp3_mono(tmp_wav, dst_mp3, bitrate=bitrate, sr=sr)
    finally:
        if tmp_wav.exists():
            tmp_wav.unlink()


def lp_filter(x, cutoff, sr=SR, order=4):
    sos = signal.butter(order, min(0.95, cutoff / (sr * 0.5)), btype="low", output="sos")
    return signal.sosfilt(sos, x)


def hp_filter(x, cutoff, sr=SR, order=3):
    sos = signal.butter(order, max(0.001, cutoff / (sr * 0.5)), btype="high", output="sos")
    return signal.sosfilt(sos, x)


def bp_filter(x, lo, hi, sr=SR, order=3):
    nyq = sr * 0.5
    sos = signal.butter(order, [max(0.001, lo / nyq), min(0.95, hi / nyq)], btype="band", output="sos")
    return signal.sosfilt(sos, x)


def soft_clip(x, drive=1.6):
    return np.tanh(x * drive) / np.tanh(drive)


# ==============================================================================
# 1. 10 WEAPON FAMILY SOUND SIGNATURES (Heavy, Distinct, Zero Wood-Clicks!)
# ==============================================================================
def build_10_weapon_sfx():
    print("🔫 Synthesizing 10 Weapon Family Sound Signatures...")
    rng = np.random.default_rng(42)

    # 1. Ballistic: Heavy Autocannon (Sub punch + brass crack + bright tail)
    dur = 0.22
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    kick_f = 155 * np.exp(-t * 34) + 52
    kick = np.sin(2 * np.pi * np.cumsum(kick_f) / SR) * np.exp(-t * 19)
    crack = bp_filter(rng.standard_normal(t.size), 900, 4800) * np.exp(-t * 28)
    mech = np.sin(2 * np.pi * 680 * t) * np.exp(-t * 70) * 0.35
    w1 = soft_clip(kick * 0.95 + crack * 0.72 + mech, 1.9) * 0.90
    write_synth_mp3(OUT_AUDIO / "sfx_wpn_01_ballistic.mp3", w1, "64k")

    # 2. Incendiary: Fiery Flame-Burst Whoosh
    dur = 0.28
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    noise = rng.standard_normal(t.size)
    flame = bp_filter(noise, 260, 2100) * (1 - np.exp(-t * 45)) * np.exp(-t * 9.5)
    thump = np.sin(2 * np.pi * (95 * np.exp(-t * 14) + 45) * t) * np.exp(-t * 15) * 0.55
    crackle = hp_filter(noise, 3800) * (rng.random(t.size) > 0.93) * np.exp(-t * 10) * 0.35
    w2 = soft_clip(flame * 1.15 + thump + crackle, 1.5) * 0.88
    write_synth_mp3(OUT_AUDIO / "sfx_wpn_02_incendiary.mp3", w2, "64k")

    # 3. Cryo: Crystalline Ice Dart + Frost Chime
    dur = 0.26
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    shimmer = (
        np.sin(2 * np.pi * 2450 * t) * 0.35
        + np.sin(2 * np.pi * 3680 * t) * 0.25
        + np.sin(2 * np.pi * 4910 * t) * 0.18
    ) * np.exp(-t * 18)
    crisp = hp_filter(rng.standard_normal(t.size), 2800) * np.exp(-t * 24) * 0.55
    punch = np.sin(2 * np.pi * (320 * np.exp(-t * 24) + 110) * t) * np.exp(-t * 22) * 0.45
    w3 = soft_clip(shimmer + crisp + punch, 1.4) * 0.88
    write_synth_mp3(OUT_AUDIO / "sfx_wpn_03_cryo.mp3", w3, "64k")

    # 4. Volt: Tesla High-Voltage Arc Snap
    dur = 0.24
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    fm = np.sin(2 * np.pi * (440 + 380 * np.sin(2 * np.pi * 115 * t)) * t) * np.exp(-t * 15)
    zap = bp_filter(rng.standard_normal(t.size), 1400, 6200) * np.exp(-t * 22) * 0.65
    w4 = soft_clip(fm * 0.72 + zap, 2.2) * 0.88
    write_synth_mp3(OUT_AUDIO / "sfx_wpn_04_volt.mp3", w4, "64k")

    # 5. Laser: Focused Sci-Fi Precision Beam Pulse
    dur = 0.20
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f = 1650 * np.exp(-t * 18) + 290
    ph = 2 * np.pi * np.cumsum(f) / SR
    beam = (np.sin(ph) * 0.65 + np.sin(2 * ph) * 0.25 + np.sin(3 * ph) * 0.12) * np.exp(-t * 12)
    w5 = soft_clip(beam * 1.15, 1.5) * 0.86
    write_synth_mp3(OUT_AUDIO / "sfx_wpn_05_laser.mp3", w5, "64k")

    # 6. Plasma: Resonant Warm Sci-Fi Energy Orb
    dur = 0.27
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f = 580 * np.exp(-t * 11) + 140 + 45 * np.sin(2 * np.pi * 38 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    orb = (np.sin(ph) * 0.7 + signal.sawtooth(ph, 0.5) * 0.25) * np.exp(-t * 11)
    w6 = soft_clip(lp_filter(orb, 2400) * 1.25, 1.6) * 0.88
    write_synth_mp3(OUT_AUDIO / "sfx_wpn_06_plasma.mp3", w6, "64k")

    # 7. Bio-Acid: Corrosive Sizzle Splash
    dur = 0.26
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sizz = bp_filter(rng.standard_normal(t.size), 1200, 5800) * (1 - np.exp(-t * 50)) * np.exp(-t * 10)
    bloop = np.sin(2 * np.pi * (280 + 180 * np.sin(2 * np.pi * 24 * t)) * t) * np.exp(-t * 16) * 0.55
    w7 = soft_clip(sizz * 0.8 + bloop, 1.5) * 0.86
    write_synth_mp3(OUT_AUDIO / "sfx_wpn_07_bio_acid.mp3", w7, "64k")

    # 8. Sonic: Deep Bass Shockwave Thump
    dur = 0.30
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f = 220 * np.exp(-t * 18) + 42
    ph = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(ph) * np.exp(-t * 9.5)
    ring = np.sin(2 * np.pi * 420 * t) * np.exp(-t * 22) * 0.28
    w8 = soft_clip(sub * 1.1 + ring, 1.8) * 0.92
    write_synth_mp3(OUT_AUDIO / "sfx_wpn_08_sonic.mp3", w8, "64k")

    # 9. Void: Dark Gravity Warp Pulse
    dur = 0.32
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f = 95 + 160 * np.exp(-((t - 0.09) ** 2) / 0.0025)
    ph = 2 * np.pi * np.cumsum(f) / SR
    warp = (np.sin(ph) * 0.75 + np.sin(ph * 1.498) * 0.30) * np.exp(-t * 7.5)
    w9 = soft_clip(lp_filter(warp, 1900) * 1.2, 1.7) * 0.90
    write_synth_mp3(OUT_AUDIO / "sfx_wpn_09_void.mp3", w9, "64k")

    # 10. Cosmic Omega: Celestial Harmonic Power Blast
    dur = 0.32
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f_sub = 190 * np.exp(-t * 22) + 60
    sub = np.sin(2 * np.pi * np.cumsum(f_sub) / SR) * np.exp(-t * 12) * 0.75
    chord = (
        np.sin(2 * np.pi * 587.3 * t) * 0.30
        + np.sin(2 * np.pi * 880.0 * t) * 0.25
        + np.sin(2 * np.pi * 1174.6 * t) * 0.20
    ) * np.exp(-t * 11)
    spark = hp_filter(rng.standard_normal(t.size), 3200) * np.exp(-t * 24) * 0.25
    w10 = soft_clip(sub + chord + spark, 1.5) * 0.90
    write_synth_mp3(OUT_AUDIO / "sfx_wpn_10_cosmic_omega.mp3", w10, "64k")


# ==============================================================================
# 2. 3-TIER SEAMLESS VEHICLE ENGINE LOOPS (STD / VIP / LEG)
# ==============================================================================
def build_3_engines():
    print("🏎️ Synthesizing 3-Tier Seamless Engine Loops...")
    dur = 3.0  # Exact integer frequency cycles -> clickless loop!
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)

    # STD: Warm Sport V8 Combat Purr (base 52 Hz)
    f0 = 52.0
    std = (
        np.sin(2 * np.pi * f0 * t) * 0.55
        + np.sin(2 * np.pi * (f0 * 2) * t) * 0.34
        + np.sin(2 * np.pi * (f0 * 3) * t) * 0.18
        + np.sin(2 * np.pi * (f0 * 4) * t) * 0.10
    ) * (0.90 + 0.10 * np.sin(2 * np.pi * 2.0 * t))
    std = lp_filter(soft_clip(std, 1.5), 420) * 0.75
    write_synth_mp3(OUT_AUDIO / "sfx_engine_std.mp3", std, "64k")

    # VIP: Twin-Turbo Hypercar Hum (smooth 74 Hz + subtle turbine whine at 444 Hz)
    f1 = 74.0
    vip = (
        np.sin(2 * np.pi * f1 * t) * 0.50
        + np.sin(2 * np.pi * (f1 * 2) * t) * 0.30
        + np.sin(2 * np.pi * (f1 * 3) * t) * 0.15
        + np.sin(2 * np.pi * (f1 * 6) * t) * 0.08
    ) * (0.92 + 0.08 * np.sin(2 * np.pi * 3.0 * t))
    vip = lp_filter(soft_clip(vip, 1.3), 750) * 0.72
    write_synth_mp3(OUT_AUDIO / "sfx_engine_vip.mp3", vip, "64k")

    # LEG: Futuristic Plasma Energy Turbine (clean sci-fi harmonic hover)
    f2 = 96.0
    leg = (
        np.sin(2 * np.pi * f2 * t) * 0.45
        + np.sin(2 * np.pi * (f2 * 1.5) * t) * 0.25
        + np.sin(2 * np.pi * (f2 * 3.0) * t) * 0.15
        + np.sin(2 * np.pi * (f2 * 5.0) * t) * 0.07
    ) * (0.90 + 0.10 * np.sin(2 * np.pi * 2.0 * t))
    leg = lp_filter(leg, 1100) * 0.70
    write_synth_mp3(OUT_AUDIO / "sfx_engine_leg.mp3", leg, "64k")


# ==============================================================================
# 3. CORE COMBAT & UI SFX (Cinematic Explosions, Metallic Hit, Boss Klaxon!)
# ==============================================================================
def build_core_sfx():
    print("💥 Synthesizing Upgraded AAA Combat & UI SFX...")
    rng = np.random.default_rng(108)

    # Metallic Armor Hit (crisp steel ping, NOT a wood click!)
    t = np.linspace(0, 0.11, int(SR * 0.11), endpoint=False)
    hit = (
        np.sin(2 * np.pi * 1380 * t) * 0.45 * np.exp(-t * 48)
        + np.sin(2 * np.pi * 2240 * t) * 0.30 * np.exp(-t * 62)
        + bp_filter(rng.standard_normal(t.size), 1500, 5000) * np.exp(-t * 55) * 0.40
    )
    write_synth_mp3(OUT_AUDIO / "sfx_hit.mp3", soft_clip(hit, 1.4) * 0.85, "64k")

    # Side Missile Launch (whoosh ignition)
    t = np.linspace(0, 0.36, int(SR * 0.36), endpoint=False)
    whoosh = bp_filter(rng.standard_normal(t.size), 450, 3200) * (1 - np.exp(-t * 32)) * np.exp(-t * 6.5)
    pop = np.sin(2 * np.pi * (240 * np.exp(-t * 22) + 80) * t) * np.exp(-t * 20) * 0.55
    write_synth_mp3(OUT_AUDIO / "sfx_missile.mp3", soft_clip(whoosh * 0.95 + pop, 1.6) * 0.88, "64k")

    # Small Explosion
    t = np.linspace(0, 0.55, int(SR * 0.55), endpoint=False)
    boom_s = np.sin(2 * np.pi * np.cumsum(115 * np.exp(-t * 12) + 36) / SR) * np.exp(-t * 7.5)
    blast_s = lp_filter(rng.standard_normal(t.size), 1100) * np.exp(-t * 7.2)
    write_synth_mp3(OUT_AUDIO / "sfx_exp_sm.mp3", soft_clip(boom_s * 0.95 + blast_s * 0.85, 2.0) * 0.92, "64k")

    # Large Cinematic Explosion (Boss / Truck / Fuel Barrel)
    t = np.linspace(0, 1.15, int(SR * 1.15), endpoint=False)
    boom_l = np.sin(2 * np.pi * np.cumsum(105 * np.exp(-t * 8.5) + 28) / SR) * np.exp(-t * 3.8)
    rumble = lp_filter(rng.standard_normal(t.size), 720) * np.exp(-t * 3.4)
    shrapnel = bp_filter(rng.standard_normal(t.size), 1400, 4800) * np.exp(-t * 6.0) * 0.45
    write_synth_mp3(OUT_AUDIO / "sfx_exp_lg.mp3", soft_clip(boom_l * 1.1 + rumble * 0.95 + shrapnel, 2.2) * 0.94, "64k")

    # Cinematic Boss Warning Alarm (3 menacing cyber-siren pulses + deep sub drone)
    dur = 2.1
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    pulse = np.maximum(0.0, np.sin(2 * np.pi * (3.0 / dur) * t - 0.4)) ** 0.5
    siren_f = 340 + 180 * pulse
    siren = (signal.sawtooth(2 * np.pi * np.cumsum(siren_f) / SR) * 0.45 + np.sin(2 * np.pi * 68 * t) * 0.55) * pulse
    alarm = lp_filter(soft_clip(siren, 1.8), 1800) * np.minimum(1.0, (dur - t) * 4)
    write_synth_mp3(OUT_AUDIO / "sfx_boss_alarm.mp3", alarm * 0.90, "64k")

    # Ultimate Activation Surge
    dur = 1.1
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    riser = np.sin(2 * np.pi * np.cumsum(180 + 920 * (t / dur) ** 1.8) / SR) * np.minimum(1, t * 6) * np.exp(-t * 2.2)
    drop = np.sin(2 * np.pi * np.cumsum(140 * np.exp(-t * 9) + 38) / SR) * np.exp(-t * 3.5)
    shimmer = hp_filter(rng.standard_normal(t.size), 2200) * np.exp(-t * 4.0) * 0.35
    write_synth_mp3(OUT_AUDIO / "sfx_ultimate.mp3", soft_clip(riser * 0.65 + drop * 1.0 + shimmer, 1.9) * 0.93, "64k")

    # Overcharge Rail Blast
    dur = 0.65
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    oc_sub = np.sin(2 * np.pi * np.cumsum(260 * np.exp(-t * 16) + 46) / SR) * np.exp(-t * 5.2)
    oc_zap = signal.sawtooth(2 * np.pi * np.cumsum(1400 * np.exp(-t * 12) + 180) / SR) * np.exp(-t * 7.5) * 0.45
    write_synth_mp3(OUT_AUDIO / "sfx_overcharge.mp3", soft_clip(oc_sub + oc_zap, 2.0) * 0.92, "64k")

    # Nitro Afterburner Ignition
    dur = 0.85
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    jet = bp_filter(rng.standard_normal(t.size), 280, 2600) * (1 - np.exp(-t * 18)) * np.exp(-t * 2.4)
    turb = np.sin(2 * np.pi * np.cumsum(220 + 620 * (1 - np.exp(-t * 5))) / SR) * np.exp(-t * 3.0) * 0.38
    write_synth_mp3(OUT_AUDIO / "sfx_nitro.mp3", soft_clip(jet * 0.95 + turb, 1.6) * 0.90, "64k")

    # Near Miss Doppler Whoosh
    dur = 0.34
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * t / dur) ** 1.5
    whoosh = bp_filter(rng.standard_normal(t.size), 600, 3800) * env * 0.75
    dop = np.sin(2 * np.pi * np.cumsum(980 * np.exp(-t * 6) + 280) / SR) * env * 0.45
    write_synth_mp3(OUT_AUDIO / "sfx_nearmiss.mp3", soft_clip(whoosh + dop, 1.4) * 0.86, "64k")

    # Shield Impact
    dur = 0.32
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sh = np.sin(2 * np.pi * np.cumsum(420 * np.exp(-t * 14) + 90) / SR) * np.exp(-t * 8.5)
    buzz = bp_filter(rng.standard_normal(t.size), 700, 2800) * np.exp(-t * 16) * 0.55
    write_synth_mp3(OUT_AUDIO / "sfx_shield_hit.mp3", soft_clip(sh + buzz, 1.7) * 0.90, "64k")

    # Coin Pickup (Crisp Bright Metallic Chime)
    dur = 0.22
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    coin = np.sin(2 * np.pi * 1318.5 * t) * np.exp(-t * 22) * 0.5 + np.sin(2 * np.pi * 1975.5 * t) * (t > 0.045) * np.exp(-np.maximum(0, t - 0.045) * 18) * 0.65
    write_synth_mp3(OUT_AUDIO / "sfx_coin.mp3", coin * 0.88, "64k")

    # Upgrade / Powerup Fanfare
    dur = 0.45
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    notes = [(0.0, 523.25), (0.09, 659.25), (0.18, 783.99), (0.27, 1046.5)]
    up = np.zeros_like(t)
    for st, freq in notes:
        mask = t >= st
        dt = np.maximum(0, t - st)
        up += mask * (np.sin(2 * np.pi * freq * dt) + 0.3 * np.sin(4 * np.pi * freq * dt)) * np.exp(-dt * 12) * 0.38
    write_synth_mp3(OUT_AUDIO / "sfx_upgrade.mp3", soft_clip(up, 1.3) * 0.88, "64k")

    # UI Click & Star Slam
    t = np.linspace(0, 0.06, int(SR * 0.06), endpoint=False)
    click = np.sin(2 * np.pi * (920 * np.exp(-t * 55) + 320) * t) * np.exp(-t * 68) * 0.75
    write_synth_mp3(OUT_AUDIO / "sfx_click.mp3", click, "64k")

    t = np.linspace(0, 0.38, int(SR * 0.38), endpoint=False)
    star = (np.sin(2 * np.pi * 880 * t) * 0.4 + np.sin(2 * np.pi * 1318.5 * t) * 0.4 + np.sin(2 * np.pi * 1760 * t) * 0.25) * np.exp(-t * 8.5)
    star += np.sin(2 * np.pi * np.cumsum(160 * np.exp(-t * 25) + 55) / SR) * np.exp(-t * 18) * 0.65
    write_synth_mp3(OUT_AUDIO / "sfx_star.mp3", soft_clip(star, 1.4) * 0.90, "64k")


# ==============================================================================
# 4. STUDIO SYNTHWAVE MUSIC TRACKS (Hangar Menu + High-Octane Combat Loop)
# ==============================================================================
def midi_to_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def add_note(buf, start_s, dur_s, freq, vol=0.2, wave_type="saw", sr=SR):
    i0 = int(start_s * sr)
    n = int(dur_s * sr)
    if i0 >= len(buf) or n <= 0:
        return
    i1 = min(len(buf), i0 + n)
    t = np.linspace(0, (i1 - i0) / sr, i1 - i0, endpoint=False)
    if wave_type == "saw":
        w = signal.sawtooth(2 * np.pi * freq * t) * 0.65 + np.sin(2 * np.pi * freq * t) * 0.35
    elif wave_type == "square":
        w = signal.square(2 * np.pi * freq * t) * 0.55 + np.sin(2 * np.pi * freq * t) * 0.45
    elif wave_type == "pad":
        w = (
            np.sin(2 * np.pi * freq * t) * 0.55
            + np.sin(2 * np.pi * (freq * 1.004) * t) * 0.30
            + np.sin(2 * np.pi * (freq * 2.0) * t) * 0.15
        )
    else:
        w = np.sin(2 * np.pi * freq * t)
    att = np.minimum(1.0, t / (0.04 if wave_type == "pad" else 0.008))
    rel = np.exp(-t * (2.4 if wave_type == "pad" else 6.8))
    buf[i0:i1] += w * att * rel * vol


def add_kick(buf, start_s, vol=0.55, sr=SR):
    i0 = int(start_s * sr)
    n = int(0.18 * sr)
    if i0 >= len(buf):
        return
    i1 = min(len(buf), i0 + n)
    t = np.linspace(0, (i1 - i0) / sr, i1 - i0, endpoint=False)
    f = 135 * np.exp(-t * 36) + 42
    buf[i0:i1] += np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t * 18) * vol


def add_snare(buf, start_s, rng, vol=0.35, sr=SR):
    i0 = int(start_s * sr)
    n = int(0.16 * sr)
    if i0 >= len(buf):
        return
    i1 = min(len(buf), i0 + n)
    t = np.linspace(0, (i1 - i0) / sr, i1 - i0, endpoint=False)
    body = np.sin(2 * np.pi * 195 * t) * np.exp(-t * 28) * 0.5
    sn = bp_filter(rng.standard_normal(t.size), 1200, 6000) * np.exp(-t * 20) * 0.8
    buf[i0:i1] += (body + sn) * vol


def add_hat(buf, start_s, rng, vol=0.14, sr=SR):
    i0 = int(start_s * sr)
    n = int(0.055 * sr)
    if i0 >= len(buf):
        return
    i1 = min(len(buf), i0 + n)
    t = np.linspace(0, (i1 - i0) / sr, i1 - i0, endpoint=False)
    buf[i0:i1] += hp_filter(rng.standard_normal(t.size), 6200) * np.exp(-t * 65) * vol


def build_music_tracks():
    print("🎵 Composing Studio Seamless Music Tracks (Menu & Combat)...")
    rng = np.random.default_rng(2026)

    # A. Hangar Menu Track — 100 BPM, 8 bars (19.2s seamless dark cyberpunk groove)
    bpm = 100.0
    beat = 60.0 / bpm
    bars = 8
    total_s = bars * 4 * beat
    mix = np.zeros(int(SR * total_s), dtype=np.float32)

    chords = [
        [50, 57, 62, 65],  # Dm
        [46, 53, 58, 62],  # Bb
        [48, 55, 60, 64],  # C
        [45, 52, 57, 61],  # A
    ]
    arp = [62, 65, 69, 74, 69, 65, 62, 69]

    for bar in range(bars):
        ch = chords[bar % len(chords)]
        t_bar = bar * 4 * beat
        for note in ch:
            add_note(mix, t_bar, 4 * beat, midi_to_hz(note), vol=0.11, wave_type="pad")
        bass_root = ch[0] - 12
        for step in range(8):
            st = t_bar + step * 0.5 * beat
            add_note(mix, st, 0.45 * beat, midi_to_hz(bass_root + (12 if step % 4 == 3 else 0)), vol=0.22, wave_type="saw")
            add_note(mix, st, 0.35 * beat, midi_to_hz(arp[(step + bar) % len(arp)]), vol=0.09, wave_type="sine")
            if step % 2 == 0:
                add_hat(mix, st + 0.25 * beat, rng, vol=0.07)
        add_kick(mix, t_bar, vol=0.38)
        add_kick(mix, t_bar + 2.0 * beat, vol=0.34)
        add_snare(mix, t_bar + 1.0 * beat, rng, vol=0.16)
        add_snare(mix, t_bar + 3.0 * beat, rng, vol=0.18)

    mix = lp_filter(mix, 7500)
    mix = soft_clip(mix, 1.35) * 0.78
    write_synth_mp3(OUT_AUDIO / "bgm_menu.mp3", mix, "96k")

    # B. High-Octane Combat Track — 126 BPM, 16 bars (30.48s driving synth-rock A/B sections)
    bpm = 126.0
    beat = 60.0 / bpm
    bars = 16
    total_s = bars * 4 * beat
    cmix = np.zeros(int(SR * total_s), dtype=np.float32)

    prog_a = [38, 38, 34, 36]  # D1, D1, Bb0, C1
    prog_b = [34, 36, 38, 41]  # Bb0, C1, D1, F1
    riff_a = [62, 65, 69, 65, 67, 69, 70, 69, 65, 67, 69, 65, 64, 62, 60, 62]
    riff_b = [74, 72, 70, 69, 70, 72, 74, 77, 76, 74, 72, 70, 69, 67, 65, 69]

    for bar in range(bars):
        sec_b = bar >= 8
        root = (prog_b if sec_b else prog_a)[bar % 4]
        riff = riff_b if sec_b else riff_a
        t_bar = bar * 4 * beat

        # Driving 16th-note cyberpunk bassline
        for s16 in range(16):
            st = t_bar + s16 * 0.25 * beat
            octave_jump = 12 if (s16 % 4 == 2) else 0
            add_note(cmix, st, 0.22 * beat, midi_to_hz(root + octave_jump), vol=0.24, wave_type="saw")
            if s16 % 2 == 1:
                add_hat(cmix, st, rng, vol=0.12)

        # Punchy 4-on-the-floor kick + driving snare
        for b in range(4):
            add_kick(cmix, t_bar + b * beat, vol=0.52)
        add_snare(cmix, t_bar + 1.0 * beat, rng, vol=0.34)
        add_snare(cmix, t_bar + 3.0 * beat, rng, vol=0.36)
        if bar % 4 == 3:
            add_snare(cmix, t_bar + 3.5 * beat, rng, vol=0.28)
            add_snare(cmix, t_bar + 3.75 * beat, rng, vol=0.32)

        # Heroic Synth Lead Melody
        for step8 in range(8):
            st = t_bar + step8 * 0.5 * beat
            n_midi = riff[((bar % 2) * 8 + step8) % len(riff)]
            add_note(cmix, st, 0.42 * beat, midi_to_hz(n_midi), vol=0.18 if sec_b else 0.14, wave_type="square")

        # Power Pad
        add_note(cmix, t_bar, 4 * beat, midi_to_hz(root + 24), vol=0.10, wave_type="pad")
        add_note(cmix, t_bar, 4 * beat, midi_to_hz(root + 31), vol=0.08, wave_type="pad")

    cmix = lp_filter(cmix, 9200)
    cmix = soft_clip(cmix, 1.55) * 0.82
    write_synth_mp3(OUT_AUDIO / "bgm_combat.mp3", cmix, "96k")


# ==============================================================================
# 5. EDGE-TTS NEURAL VOICE BANK (7 COMMANDERS + ANNOUNCER + BOSS TAUNTS)
# ==============================================================================
DSP_PROFILES = {
    "human_radio": "highpass=f=150,lowpass=f=6800,equalizer=f=2800:width_type=o:width=1.4:g=3.5,acompressor=threshold=-16dB:ratio=3:attack=5:release=60,silenceremove=start_periods=1:start_threshold=-45dB",
    "robotic_mech": "asetrate=24000*0.92,aresample=24000,highpass=f=260,lowpass=f=4400,aecho=0.8:0.85:18|36:0.45|0.28,flanger=delay=4:depth=1.5:speed=0.8,acompressor=threshold=-16dB:ratio=4,silenceremove=start_periods=1:start_threshold=-45dB",
    "chrono_deep": "asetrate=24000*0.93,aresample=24000,highpass=f=110,aecho=0.8:0.82:135:0.32,acompressor=threshold=-16dB:ratio=3,silenceremove=start_periods=1:start_threshold=-45dB",
    "cosmic_omega": "asetrate=24000*0.87,aresample=24000,highpass=f=90,aecho=0.8:0.85:160|300:0.42|0.24,acompressor=threshold=-15dB:ratio=4,silenceremove=start_periods=1:start_threshold=-45dB",
    "announcer": "highpass=f=130,equalizer=f=2600:width_type=o:width=1.5:g=4.5,aecho=0.8:0.85:65:0.22,acompressor=threshold=-15dB:ratio=4:attack=4:release=50,silenceremove=start_periods=1:start_threshold=-45dB",
    "boss_villain": "asetrate=24000*0.84,aresample=24000,highpass=f=100,lowpass=f=4600,aecho=0.8:0.84:40|95:0.42|0.25,acompressor=threshold=-14dB:ratio=5,silenceremove=start_periods=1:start_threshold=-45dB",
}

VOICE_JOBS = [
    # --- 7 COMMANDERS ---
    # 1. Tariq (Standard Free)
    ("cmd_01_tariq__select", "ar-SA-HamedNeural", "en-US-GuyNeural", "human_radio", "+6%", "+0Hz",
     "طارق جاهز للقيادة! فلنشعل الطريق!", "Tariq ready for deployment! Let's burn the highway!"),
    ("cmd_01_tariq__start", "ar-SA-HamedNeural", "en-US-GuyNeural", "human_radio", "+8%", "+0Hz",
     "المحركات جاهزة، انطلق!", "Engines hot, roll out!"),
    ("cmd_01_tariq__ready", "ar-SA-HamedNeural", "en-US-GuyNeural", "human_radio", "+8%", "+0Hz",
     "وابل الصواريخ جاهز للإطلاق!", "Orbital missiles locked and ready!"),
    ("cmd_01_tariq__ult", "ar-SA-HamedNeural", "en-US-GuyNeural", "human_radio", "+10%", "+2Hz",
     "وابل الصواريخ المداري ينطلق الآن!", "Orbital missile barrage! Fire at will!"),
    ("cmd_01_tariq__win", "ar-SA-HamedNeural", "en-US-GuyNeural", "human_radio", "+5%", "+0Hz",
     "انتصار نظيف! أحسنت القيادة!", "Clean victory! Outstanding driving!"),

    # 2. Aegis-02 (Shield Mech — Robotic DSP!)
    ("cmd_02_lina__select", "ar-AE-HamdanNeural", "en-US-ChristopherNeural", "robotic_mech", "+4%", "-4Hz",
     "النظام آيجيس صفر اثنان متصل. الدروع جاهزة.", "Unit Aegis zero two online. Shields calibrated."),
    ("cmd_02_lina__start", "ar-AE-HamdanNeural", "en-US-ChristopherNeural", "robotic_mech", "+6%", "-4Hz",
     "تفعيل بروتوكول الحماية. ابدأ المسار.", "Defense protocol active. Commencing run."),
    ("cmd_02_lina__ready", "ar-AE-HamdanNeural", "en-US-ChristopherNeural", "robotic_mech", "+6%", "-4Hz",
     "طاقة قبة النبض الكهرومغناطيسي مئة بالمئة.", "EMP protective dome at one hundred percent."),
    ("cmd_02_lina__ult", "ar-AE-HamdanNeural", "en-US-ChristopherNeural", "robotic_mech", "+8%", "-4Hz",
     "تفعيل قبة النبض الكهرومغناطيسي! الحماية القصوى!", "EMP dome engaged! Maximum shield defense!"),
    ("cmd_02_lina__win", "ar-AE-HamdanNeural", "en-US-ChristopherNeural", "robotic_mech", "+4%", "-4Hz",
     "تم تأمين المسار بنجاح تام.", "Sector secured. Mission complete."),

    # 3. Saqr (Laser Sniper)
    ("cmd_03_saqr__select", "ar-EG-ShakirNeural", "en-GB-RyanNeural", "human_radio", "+2%", "-6Hz",
     "صقر في الخدمة. لا هدف يفلت من منظاري.", "Saqr on deck. No target escapes my sights."),
    ("cmd_03_saqr__start", "ar-EG-ShakirNeural", "en-GB-RyanNeural", "human_radio", "+4%", "-6Hz",
     "الهدف في المرمى. لنبدأ الصيد.", "Targets locked. Begin the hunt."),
    ("cmd_03_saqr__ready", "ar-EG-ShakirNeural", "en-GB-RyanNeural", "human_radio", "+6%", "-6Hz",
     "مدفع الرايلغن مشحون بالكامل.", "Super railgun fully charged."),
    ("cmd_03_saqr__ult", "ar-EG-ShakirNeural", "en-GB-RyanNeural", "human_radio", "+8%", "-6Hz",
     "شعاع الرايلغن الخارق! إطلق!", "Super railgun beam! Fire!"),
    ("cmd_03_saqr__win", "ar-EG-ShakirNeural", "en-GB-RyanNeural", "human_radio", "+2%", "-6Hz",
     "إصابة قاتلة في الصميم.", "Direct hit. Target neutralized."),

    # 4. Rakan (Asphalt Ember)
    ("cmd_04_rakan__select", "ar-JO-TaimNeural", "en-US-EricNeural", "human_radio", "+10%", "+3Hz",
     "راكان وصل! استعد لرائحة الإسفلت المحترق!", "Rakan is here! Time to scorch the asphalt!"),
    ("cmd_04_rakan__start", "ar-JO-TaimNeural", "en-US-EricNeural", "human_radio", "+12%", "+3Hz",
     "احرق الإسفلت ولا تتوقف!", "Burn the road and never slow down!"),
    ("cmd_04_rakan__ready", "ar-JO-TaimNeural", "en-US-EricNeural", "human_radio", "+12%", "+3Hz",
     "النابالم جاهز! لنشعل الجحيم!", "Napalm tank full! Ready to ignite!"),
    ("cmd_04_rakan__ult", "ar-JO-TaimNeural", "en-US-EricNeural", "human_radio", "+12%", "+4Hz",
     "تذوقوا جدار اللهب النفاث!", "Taste the jet napalm firestorm!"),
    ("cmd_04_rakan__win", "ar-JO-TaimNeural", "en-US-EricNeural", "human_radio", "+10%", "+3Hz",
     "لا أحد يجاري سرعتي!", "Nobody can match my speed!"),

    # 5. Volt-05 (Thunder Mech — Robotic DSP!)
    ("cmd_05_valkyrie__select", "ar-QA-MoazNeural", "en-US-SteffanNeural", "robotic_mech", "+6%", "-2Hz",
     "فولت صفر خمسة جاهز للصعق. التوتر العالي نشط.", "Volt zero five armed. High voltage online."),
    ("cmd_05_valkyrie__start", "ar-QA-MoazNeural", "en-US-SteffanNeural", "robotic_mech", "+8%", "-2Hz",
     "الرعد يطيع أوامري. انطلق!", "Thunder obeys my command. Engage!"),
    ("cmd_05_valkyrie__ready", "ar-QA-MoazNeural", "en-US-SteffanNeural", "robotic_mech", "+8%", "-2Hz",
     "عاصفة الصواعق مشحونة للذروة!", "Lightning storm fully charged!"),
    ("cmd_05_valkyrie__ult", "ar-QA-MoazNeural", "en-US-SteffanNeural", "robotic_mech", "+10%", "-2Hz",
     "فلتبتلعهم عاصفة البرق المتسلسلة!", "Unleash the chain lightning tempest!"),
    ("cmd_05_valkyrie__win", "ar-QA-MoazNeural", "en-US-SteffanNeural", "robotic_mech", "+6%", "-2Hz",
     "الطريق بالكامل تحت سيطرة فولت.", "Highway completely dominated."),

    # 6. Kronos (Time Lord — Chrono Echo DSP!)
    ("cmd_06_kronos__select", "ar-SA-HamedNeural", "en-GB-RyanNeural", "chrono_deep", "+0%", "-4Hz",
     "الزمن بين يدي. اخترت الحكمة.", "Time bends to my will. Wise choice."),
    ("cmd_06_kronos__start", "ar-SA-HamedNeural", "en-GB-RyanNeural", "chrono_deep", "+2%", "-4Hz",
     "سأتحكم بكل ثانية في هذا السباق.", "Every second of this race is mine."),
    ("cmd_06_kronos__ready", "ar-SA-HamedNeural", "en-GB-RyanNeural", "chrono_deep", "+4%", "-4Hz",
     "انكماش الزمن جاهز للتفعيل.", "Time dilation ready to engage."),
    ("cmd_06_kronos__ult", "ar-SA-HamedNeural", "en-GB-RyanNeural", "chrono_deep", "+4%", "-4Hz",
     "توقف أيها العالم! انكماش الزمن!", "Freeze the world! Time dilation!"),
    ("cmd_06_kronos__win", "ar-SA-HamedNeural", "en-GB-RyanNeural", "chrono_deep", "+0%", "-4Hz",
     "النصر كان محسوماً قبل أن يبدأ.", "Victory was decided before it began."),

    # 7. Omega (Legendary Galaxy Commander — Cosmic Echo DSP!)
    ("cmd_07_omega__select", "ar-EG-ShakirNeural", "en-US-AndrewNeural", "cosmic_omega", "-2%", "-6Hz",
     "أنا نهاية الطريق وبدايته. قوة الأوميغا معك!", "I am the beginning and the end of the road. Omega awakens!"),
    ("cmd_07_omega__start", "ar-EG-ShakirNeural", "en-US-AndrewNeural", "cosmic_omega", "+2%", "-6Hz",
     "تطور بلا حدود! اكتسح المجرة!", "Infinite evolution! Conquer the highway!"),
    ("cmd_07_omega__ready", "ar-EG-ShakirNeural", "en-US-AndrewNeural", "cosmic_omega", "+2%", "-6Hz",
     "ثقب السوبرنوفا الأسود جاهز للابتلاع!", "Supernova black hole ready to consume!"),
    ("cmd_07_omega__ult", "ar-EG-ShakirNeural", "en-US-AndrewNeural", "cosmic_omega", "+4%", "-6Hz",
     "ابتلعهم يا ثقب السوبرنوفا المطلق!", "Consume them all! Supernova black hole!"),
    ("cmd_07_omega__win", "ar-EG-ShakirNeural", "en-US-AndrewNeural", "cosmic_omega", "-2%", "-6Hz",
     "انحنوا لقوة الأوميغا المطلقة!", "Bow before absolute Omega power!"),

    # --- BATTLE ANNOUNCER ---
    ("ann_double", "ar-SA-HamedNeural", "en-US-GuyNeural", "announcer", "+10%", "+2Hz",
     "تدمير مزدوج!", "Double kill!"),
    ("ann_streak", "ar-SA-HamedNeural", "en-US-GuyNeural", "announcer", "+12%", "+3Hz",
     "سلسلة نارية!", "Rampage streak!"),
    ("ann_unstoppable", "ar-SA-HamedNeural", "en-US-GuyNeural", "announcer", "+12%", "+4Hz",
     "لا يُقهر!", "Unstoppable!"),
    ("ann_boss", "ar-SA-HamedNeural", "en-US-GuyNeural", "announcer", "+8%", "+0Hz",
     "تحذير! الزعيم قادم!", "Warning! Boss approaching!"),
    ("ann_overcharge", "ar-SA-HamedNeural", "en-US-GuyNeural", "announcer", "+12%", "+3Hz",
     "طلقة خارقة!", "Overcharge blast!"),
    ("ann_victory", "ar-SA-HamedNeural", "en-US-GuyNeural", "announcer", "+8%", "+2Hz",
     "نصر أسطوري!", "Legendary victory!"),

    # --- 4 BOSSES + DEFAULT TAUNTS ---
    ("boss_01_juggernaut__intro", "ar-EG-ShakirNeural", "en-US-ChristopherNeural", "boss_villain", "+2%", "-6Hz",
     "دروعي الفولاذية ستسحق مركبتك في ثوان!", "My steel armor will crush your chassis in seconds!"),
    ("boss_01_juggernaut__enrage", "ar-EG-ShakirNeural", "en-US-ChristopherNeural", "boss_villain", "+8%", "-6Hz",
     "سأفتح كامل نيراني! لن تنجو من هنا!", "Full firepower! You will not survive this!"),

    ("boss_02_twin_heli__intro", "ar-AE-HamdanNeural", "en-GB-RyanNeural", "boss_villain", "+4%", "-4Hz",
     "السماء ملكي! أين ستهرب من صواريخي؟", "The sky is mine! Nowhere to hide from my rockets!"),
    ("boss_02_twin_heli__enrage", "ar-AE-HamdanNeural", "en-GB-RyanNeural", "boss_villain", "+10%", "-4Hz",
     "تدمير أبراجي أغضبني! استعد للجحيم الجوي!", "Breaking my turrets was a mistake! Brace for aerial fury!"),

    ("boss_03_laser_crawler__intro", "ar-QA-MoazNeural", "en-US-SteffanNeural", "boss_villain", "+2%", "-6Hz",
     "أشعة الليزر جاهزة لتقطيع طريقك نصفين!", "Laser arrays locked! Ready to slice your lane in half!"),
    ("boss_03_laser_crawler__enrage", "ar-QA-MoazNeural", "en-US-SteffanNeural", "boss_villain", "+8%", "-6Hz",
     "الطاقة القصوى! الليزر الكاسح سيدمر كل شيء!", "Maximum power! Sweeping beam obliteration engaged!"),

    ("boss_04_cryo_plow__intro", "ar-EG-ShakirNeural", "en-GB-RyanNeural", "boss_villain", "+2%", "-6Hz",
     "سأجمد محركك وأحطم دروعك بالصقيع!", "I will freeze your engine solid in cryo frost!"),
    ("boss_04_cryo_plow__enrage", "ar-EG-ShakirNeural", "en-GB-RyanNeural", "boss_villain", "+8%", "-6Hz",
     "عاصفة الصفر المطلق! تجمد مكانك!", "Absolute zero storm! Freeze in your tracks!"),

    ("boss_default__intro", "ar-SA-HamedNeural", "en-US-ChristopherNeural", "boss_villain", "+2%", "-6Hz",
     "توقف هنا! هذا الطريق سينتهي عندك!", "End of the road! Your run stops here!"),
    ("boss_default__enrage", "ar-SA-HamedNeural", "en-US-ChristopherNeural", "boss_villain", "+8%", "-6Hz",
     "وضع الغضب الأقصى! استعد للنهاية!", "Enrage protocol active! Prepare for destruction!"),
]


async def synth_one_voice(text, voice_name, fallback_voice, rate, pitch, out_mp3: Path, dsp_key: str):
    if out_mp3.exists() and out_mp3.stat().st_size > 1500:
        return True
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tf:
        raw_mp3 = Path(tf.name)
    try:
        for v in (voice_name, fallback_voice):
            try:
                comm = edge_tts.Communicate(text=text, voice=v, rate=rate, pitch=pitch)
                await comm.save(str(raw_mp3))
                if raw_mp3.exists() and raw_mp3.stat().st_size > 800:
                    encode_mp3_mono(raw_mp3, out_mp3, bitrate="48k", af_filter=DSP_PROFILES[dsp_key], sr=24000)
                    return True
            except Exception:
                continue
        return False
    finally:
        if raw_mp3.exists():
            raw_mp3.unlink()


async def build_all_voices():
    if edge_tts is None:
        raise RuntimeError("edge-tts is not installed! Run: pip install -q edge-tts")
    print(f"🎙️ Generating {len(VOICE_JOBS) * 2} Neural Voice Clips (AR + EN) via Edge-TTS + Studio DSP...")
    sem = asyncio.Semaphore(4)
    ok_count = 0
    fail_list = []

    async def worker(fname, v_ar, v_en, dsp, rate, pitch, txt_ar, txt_en):
        nonlocal ok_count
        async with sem:
            if await synth_one_voice(txt_ar, v_ar, "ar-SA-HamedNeural", rate, pitch, VOICE_AR / f"{fname}.mp3", dsp):
                ok_count += 1
            else:
                fail_list.append(f"ar/{fname}.mp3")
            if await synth_one_voice(txt_en, v_en, "en-US-GuyNeural", rate, pitch, VOICE_EN / f"{fname}.mp3", dsp):
                ok_count += 1
            else:
                fail_list.append(f"en/{fname}.mp3")

    await asyncio.gather(*(worker(*job) for job in VOICE_JOBS))
    print(f"✅ Voices ready: {ok_count}/{len(VOICE_JOBS) * 2} generated.")
    if fail_list:
        print("⚠️ Failed voice clips:", fail_list[:10])


def main():
    if shutil.which("ffmpeg") is None:
        raise RuntimeError("ffmpeg not found! Install ffmpeg first.")
    build_10_weapon_sfx()
    build_3_engines()
    build_core_sfx()
    build_music_tracks()
    asyncio.run(build_all_voices())

    # Write audio manifest & compute total size
    mp3s = sorted(OUT_AUDIO.rglob("*.mp3"))
    total_bytes = sum(p.stat().st_size for p in mp3s)
    manifest = {
        "version": "2.2.0-b226",
        "format": "mp3_mono_centered",
        "file_count": len(mp3s),
        "total_mb": round(total_bytes / (1024 * 1024), 2),
        "files": [str(p.as_posix()) for p in mp3s],
    }
    (OUT_AUDIO / "audio_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"\n🎧 PHASE C AUDIO STUDIO COMPLETE: {len(mp3s)} Mono MP3 files ({manifest['total_mb']} MB total)!")


if __name__ == "__main__":
    main()
