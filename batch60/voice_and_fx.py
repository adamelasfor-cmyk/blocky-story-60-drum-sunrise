"""
Viral Shorts Voiceover + Character Voice FX + Auto-Ducking Stereo Mix Engine
for Blocky 3D Stories (Kokoro-82M am_adam + multi-character voices + ffmpeg DSP).

Usage:
  .venv/bin/python batch60/voice_and_fx.py <slug> [--video-in path.mp4] [--video-out path.mp4] [--audio-out path.m4a]
"""
from __future__ import annotations

import argparse
import json
import math
import pathlib
import re
import subprocess
import tempfile
from dataclasses import dataclass

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

STUDIO = pathlib.Path(__file__).resolve().parent.parent
MODEL_ONNX = STUDIO / "models" / "kokoro" / "kokoro-v1.0.onnx"
MODEL_VOICES = STUDIO / "models" / "kokoro" / "voices-v1.0.bin"
SFX_DIR = STUDIO / "sfx"
SR = 48000

_KOKORO: Kokoro | None = None


def get_kokoro() -> Kokoro:
    global _KOKORO
    if _KOKORO is None:
        _KOKORO = Kokoro(str(MODEL_ONNX), str(MODEL_VOICES))
    return _KOKORO


def norm_word(w: str) -> str:
    return re.sub(r"[^a-z0-9']", "", w.lower().replace("’", "'").replace("‘", "'"))


def sanitize_for_tts(text: str) -> str:
    """Fix ALL-CAPS sound words (like CLANK! or BOOM!) so Kokoro speaks them naturally instead of spelling them."""
    def fix_caps(m: re.Match) -> str:
        tok = m.group(0)
        if tok in ("I", "GPS", "VIP", "TV", "OK", "DJ", "AI", "WIFI"):
            return tok
        return tok.capitalize()
    out = re.sub(r"\b[A-Z]{2,}\b", fix_caps, text)
    out = out.replace("...", ".").replace("—", ", ").replace("–", ", ")
    out = re.sub(r"\s+", " ", out).strip()
    return out


@dataclass
class Segment:
    idx: int
    text: str
    is_quote: bool
    word_start: int
    word_end: int  # inclusive index in words.json
    t_start: float
    t_end: float
    before_ctx: str
    after_ctx: str
    voice: str = "am_adam"
    fx_profile: str = "narrator_viral"
    speed: float = 1.12
    pan: float = 0.0
    is_dramatic_silence: bool = False
    is_dramatic_punch: bool = False


def parse_script_segments(script_text: str, words_data: dict) -> list[Segment]:
    """
    Split script.txt into natural narration & quoted-dialogue segments aligned 1-to-1
    to words.json["words"], ensuring zero cumulative drift across the entire video.
    """
    words = words_data["words"]
    # Step 1: split raw script into quoted vs non-quoted spans
    raw_spans: list[tuple[str, bool]] = []
    pos = 0
    for m in re.finditer(r'"([^"]+)"', script_text):
        if m.start() > pos:
            pre = script_text[pos:m.start()].strip()
            if pre:
                raw_spans.append((pre, False))
        raw_spans.append((m.group(1).strip(), True))
        pos = m.end()
    if pos < len(script_text):
        tail = script_text[pos:].strip()
        if tail:
            raw_spans.append((tail, False))

    # Step 2: further split non-quoted spans on sentence endings, and very long sentences (>15 words) on commas
    chunks: list[tuple[str, bool]] = []
    for txt, is_q in raw_spans:
        if is_q:
            chunks.append((txt, True))
            continue
        sents = [s.strip() for s in re.split(r"(?<=[.!?])\s+|\.{3}\s*", txt) if s.strip()]
        for sent in sents:
            toks = [w for w in sent.split() if norm_word(w)]
            if len(toks) > 15 and "," in sent:
                # Split near the middle comma (min 4 words per side) for tight sync + natural flow
                parts = [p.strip() for p in sent.split(",") if p.strip()]
                cur = ""
                for p in parts:
                    cur_wc = len([w for w in cur.split() if norm_word(w)])
                    cand = f"{cur}, {p}" if cur else p
                    cand_wc = len([w for w in cand.split() if norm_word(w)])
                    if cur_wc >= 4 and cand_wc >= 10:
                        chunks.append((cur + ",", False))
                        cur = p
                    else:
                        cur = cand
                if cur:
                    chunks.append((cur, False))
            else:
                chunks.append((sent, False))

    # Step 3: map each chunk to exact word indices in words.json
    segments: list[Segment] = []
    w_ptr = 0
    n_words = len(words)

    for idx, (ctext, is_q) in enumerate(chunks):
        ctoks = [norm_word(w) for w in ctext.split() if norm_word(w)]
        if not ctoks:
            continue
        w_start = w_ptr
        matched = 0
        for tok in ctoks:
            # Look ahead up to 3 words in case of punctuation/hyphen split differences
            found = False
            for off in range(0, min(4, n_words - w_ptr)):
                if norm_word(words[w_ptr + off]["w"]) == tok:
                    w_ptr = w_ptr + off + 1
                    found = True
                    matched += 1
                    break
            if not found and w_ptr < n_words:
                w_ptr += 1
                matched += 1
        w_end = max(w_start, min(n_words - 1, w_ptr - 1))
        if w_start >= n_words:
            break
        t_start = float(words[w_start]["t"])
        t_end = float(words[w_end]["end"])
        segments.append(Segment(
            idx=len(segments),
            text=ctext,
            is_quote=is_q,
            word_start=w_start,
            word_end=w_end,
            t_start=t_start,
            t_end=t_end,
            before_ctx="",
            after_ctx="",
        ))

    # Attach surrounding context for smart character/FX classification
    for i, seg in enumerate(segments):
        seg.before_ctx = segments[i - 1].text if i > 0 else ""
        seg.after_ctx = segments[i + 1].text if i + 1 < len(segments) else ""

    return segments


def classify_segments(segments: list[Segment]) -> None:
    """Assign Kokoro voice + viral Shorts voice FX profile to each segment."""
    other_voice_cycle = ["am_fenrir", "bm_george", "bm_lewis", "am_puck", "am_michael"]
    other_idx = 0
    last_speaker_voice: str | None = None

    for seg in segments:
        txt = seg.text
        low = txt.lower()
        ctx_before = seg.before_ctx.lower()
        ctx_after = seg.after_ctx.lower()
        ctx = f"{ctx_before} {ctx_after}"
        wc = seg.word_end - seg.word_start + 1

        if seg.is_quote:
            # Determine if protagonist ("I") is speaking
            protag_after = bool(re.match(
                r"^(i\s+(whispered|said|muttered|yelled|shouted|asked|replied|blurted|stammered|called|groaned|sighed|laughed|cried|hissed|snapped|warned|exclaimed|begged|told))",
                ctx_after.strip(),
            ))
            protag_before = bool(re.search(
                r"\bi\s+(whispered|said|muttered|yelled|shouted|asked|replied|blurted|stammered|called|groaned|sighed|laughed|cried|hissed|snapped|warned|exclaimed|begged|told)\b[^.!?]*$",
                ctx_before.strip(),
            ))
            is_protag = protag_after or protag_before

            is_whisper = bool(re.search(r"\b(whisper\w*|softly|quietly|hissed|hushed|under my breath)\b", ctx))
            is_mutter = bool(re.search(r"\b(mutter\w*|grumbl\w*|murmur\w*)\b", ctx))
            is_shout = (
                "!" in txt
                or bool(re.search(r"\b(yell\w*|shout\w*|scream\w*|roar\w*|bellow\w*|bark\w*|boom\w*|holler\w*)\b", ctx))
            )
            is_outside = bool(re.search(r"\b(outside|distant|across|far away|from the gate|from the roof|from the tower|sentry outside|guard outside)\b", ctx_after + " " + ctx_before[-80:]))

            if is_protag:
                seg.voice = "am_adam"
                seg.pan = 0.0
                if is_whisper:
                    seg.fx_profile = "whisper_intimate"
                    seg.speed = 1.04
                elif is_shout:
                    seg.fx_profile = "shout_courtyard"
                    seg.speed = 1.10
                else:
                    seg.fx_profile = "character_present"
                    seg.speed = 1.08
            else:
                # Continuation of same speaker across split quote (e.g., `"Wait a second," he muttered. "This horse..."`)
                is_continuation = (
                    last_speaker_voice is not None
                    and len(ctx_before.split()) <= 5
                    and bool(re.search(r"\b(he|she|they)\s+(muttered|said|added|yelled|shouted|whispered|asked|grinned|replied|laughed|snapped)\b", ctx_before))
                )
                speaker_window = f"{ctx_before[-160:]} {ctx_after[:70]}"
                if is_continuation:
                    seg.voice = last_speaker_voice
                elif re.search(r"\b(she|her|queen|princess|lady|girl|woman|duchess|aunt|mother|sister|grandma|empress|witch|maiden)\b", speaker_window):
                    seg.voice = "af_bella"
                elif re.search(r"\b(elderly|old|watchman|elder|wizard|priest|monk|judge|grandpa|ancient|beard)\b", speaker_window):
                    seg.voice = "bm_lewis"
                elif re.search(r"\b(guard|soldier|commander|captain|king|emperor|general|knight|viking|gladiator|pirate|chief|warrior)\b", speaker_window):
                    seg.voice = "am_fenrir"
                elif re.search(r"\b(sentry|noble|mayor|inspector|clerk|duke|merchant|chef|baker|referee|waiter|official|tax)\b", speaker_window):
                    seg.voice = "bm_george"
                else:
                    seg.voice = other_voice_cycle[other_idx % len(other_voice_cycle)]
                    other_idx += 1
                last_speaker_voice = seg.voice
                # Subtle L/R stereo character placement makes dialogue feel wide & cinematic
                seg.pan = -0.14 if (seg.idx % 2 == 0) else 0.14

                if is_outside:
                    seg.fx_profile = "distant_outside"
                    seg.speed = 1.08
                elif is_whisper:
                    seg.fx_profile = "whisper_intimate"
                    seg.speed = 1.04
                elif is_mutter:
                    seg.fx_profile = "mutter_elder"
                    seg.speed = 1.04
                elif is_shout:
                    seg.fx_profile = "shout_courtyard"
                    seg.speed = 1.10
                else:
                    seg.fx_profile = "character_present"
                    seg.speed = 1.08
        else:
            # Narration (always iconic Kokoro am_adam!)
            seg.voice = "am_adam"
            seg.pan = 0.0
            # Detect iconic short viral punchline / dramatic suspense pause
            is_silence_beat = bool(re.search(r"\b(nobody breathed|total silence|everything froze|everyone froze|dead silent|time stopped|held their breath)\b", low))
            is_short_punch = (
                wc <= 4
                and not re.match(r"^(he|she|i|they)\s+(said|muttered|whispered|shouted|yelled|asked|replied)\b", low)
                and bool(re.search(r"\b(mistake|breathed|instantly|froze|silence|disaster|vanished|chaos|trap|wrong|doom|boom|crash|stopped|quiet|paused)\b", low))
            )
            acronyms = {"GPS", "VIP", "WIFI", "DNA", "UFO", "BBQ", "ATM", "FBI", "CIA", "CEO", "USA"}
            has_sfx_caps = any(m.group(0) not in acronyms for m in re.finditer(r"\b[A-Z]{3,}\b", txt))
            if is_silence_beat:
                seg.fx_profile = "dramatic_silence"
                seg.speed = 0.96
                seg.is_dramatic_silence = True
                seg.is_dramatic_punch = True
            elif is_short_punch:
                seg.fx_profile = "dramatic_punch"
                seg.speed = 0.98
                seg.is_dramatic_punch = True
            elif has_sfx_caps:
                seg.fx_profile = "narrator_impact"
                seg.speed = 1.12
            else:
                seg.fx_profile = "narrator_viral"
                seg.speed = 1.12


def trim_silence(x: np.ndarray, sr: int, thresh_db: float = -40.0) -> np.ndarray:
    if len(x) == 0:
        return x
    thresh = 10 ** (thresh_db / 20.0)
    idx = np.where(np.abs(x) > thresh)[0]
    if len(idx) == 0:
        return x
    pad_l = int(0.012 * sr)
    pad_r = int(0.020 * sr)
    i0 = max(0, int(idx[0]) - pad_l)
    i1 = min(len(x), int(idx[-1]) + pad_r)
    y = x[i0:i1].copy()
    fl = min(len(y) // 4, int(0.008 * sr))
    fr = min(len(y) // 4, int(0.015 * sr))
    if fl > 1:
        y[:fl] *= np.linspace(0.0, 1.0, fl)
    if fr > 1:
        y[-fr:] *= np.linspace(1.0, 0.0, fr)
    return y


def ffmpeg_filter_wav(x: np.ndarray, in_sr: int, af_chain: str, out_sr: int = SR, pad_tail_s: float = 0.0) -> np.ndarray:
    """Run an ffmpeg audio filter chain on a mono float32 numpy array, returning mono float32 at out_sr."""
    if pad_tail_s > 0:
        x = np.concatenate([x, np.zeros(int(pad_tail_s * in_sr), dtype=np.float32)])
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=True) as fin, tempfile.NamedTemporaryFile(suffix=".wav", delete=True) as fout:
        sf.write(fin.name, np.clip(x, -0.99, 0.99), in_sr, subtype="PCM_16")
        cmd = [
            "ffmpeg", "-y", "-v", "error",
            "-i", fin.name,
            "-af", af_chain,
            "-ac", "1", "-ar", str(out_sr),
            "-c:a", "pcm_s16le",
            fout.name,
        ]
        subprocess.run(cmd, check=True)
        y, _ = sf.read(fout.name, dtype="float32")
    return y


def build_atempo_chain(factor: float) -> str:
    """Chain ffmpeg atempo filters cleanly for any positive tempo factor."""
    parts = []
    f = factor
    while f > 2.0:
        parts.append("atempo=2.0")
        f /= 2.0
    while f < 0.5:
        parts.append("atempo=0.5")
        f /= 0.5
    parts.append(f"atempo={f:.4f}")
    return ",".join(parts)


FX_FILTERS = {
    # Deep, punchy, crisp YouTube Shorts / TikTok narrator chain
    "narrator_viral": (
        "highpass=f=70,"
        "equalizer=f=125:t=q:w=1.0:g=3.5,"
        "equalizer=f=320:t=q:w=1.2:g=-2.5,"
        "equalizer=f=3400:t=q:w=1.3:g=3.5,"
        "equalizer=f=9500:t=q:w=1.0:g=2.0,"
        "acompressor=threshold=-16dB:ratio=3.5:attack=4:release=65:makeup=2.2,"
        "alimiter=limit=0.92:attack=2:release=40"
    ),
    # Energetic narrator line with ALL-CAPS impact word (extra punch + crisp bite)
    "narrator_impact": (
        "highpass=f=70,"
        "equalizer=f=120:t=q:w=1.0:g=4.0,"
        "equalizer=f=320:t=q:w=1.2:g=-2.5,"
        "equalizer=f=3600:t=q:w=1.2:g=4.2,"
        "acompressor=threshold=-15dB:ratio=4.0:attack=3:release=55:makeup=2.5,"
        "aecho=0.88:0.82:38:0.14,"
        "alimiter=limit=0.92:attack=2:release=40"
    ),
    # Iconic viral dramatic punchline ("Big mistake." -> deep bass weight + cinematic hall echo tail)
    "dramatic_punch": (
        "highpass=f=55,"
        "equalizer=f=105:t=q:w=0.9:g=5.5,"
        "equalizer=f=300:t=q:w=1.2:g=-3.0,"
        "equalizer=f=3200:t=q:w=1.3:g=3.2,"
        "acompressor=threshold=-16dB:ratio=4.0:attack=4:release=70:makeup=2.8,"
        "aecho=0.85:0.75:60|135|220:0.32|0.18|0.09,"
        "alimiter=limit=0.92:attack=2:release=50"
    ),
    # Eerie tension silence line ("Nobody breathed." -> intimate breathy clarity + dark reverb tail)
    "dramatic_silence": (
        "highpass=f=85,"
        "equalizer=f=140:t=q:w=1.0:g=3.0,"
        "equalizer=f=4200:t=q:w=1.2:g=4.0,"
        "acompressor=threshold=-18dB:ratio=3.0:attack=5:release=80:makeup=2.0,"
        "aecho=0.84:0.72:75|160:0.34|0.16,"
        "alimiter=limit=0.90:attack=2:release=50"
    ),
    # Loud courtyard/megaphone shout ("Tribute for the wooden statue!")
    "shout_courtyard": (
        "highpass=f=130,lowpass=f=7800,"
        "equalizer=f=2400:t=q:w=1.1:g=5.5,"
        "equalizer=f=400:t=q:w=1.2:g=-2.0,"
        "acompressor=threshold=-14dB:ratio=5.0:attack=2:release=45:makeup=3.2,"
        "aecho=0.86:0.78:48|105:0.32|0.15,"
        "alimiter=limit=0.92:attack=2:release=40"
    ),
    # Distant exterior character shouting from outside ("Is the statue allergic to dust?")
    "distant_outside": (
        "highpass=f=320,lowpass=f=3800,"
        "equalizer=f=1800:t=q:w=1.0:g=4.0,"
        "acompressor=threshold=-15dB:ratio=4.5:attack=3:release=50:makeup=2.5,"
        "aecho=0.82:0.75:68|145:0.38|0.18,"
        "alimiter=limit=0.88:attack=2:release=40"
    ),
    # Close-mic intimate whisper inside dark space ("Did someone order extra garlic?")
    "whisper_intimate": (
        "highpass=f=140,"
        "equalizer=f=200:t=q:w=1.0:g=-3.0,"
        "equalizer=f=4800:t=q:w=1.1:g=5.0,"
        "equalizer=f=9000:t=q:w=1.0:g=3.5,"
        "acompressor=threshold=-20dB:ratio=3.2:attack=4:release=60:makeup=1.5,"
        "aecho=0.85:0.80:22|46:0.22|0.10,"
        "volume=0.86,"
        "alimiter=limit=0.88:attack=2:release=40"
    ),
    # Gruff elderly / watchman mutter ("Wait a second... toasted oregano!")
    "mutter_elder": (
        "highpass=f=75,"
        "equalizer=f=150:t=q:w=1.0:g=3.5,"
        "equalizer=f=2600:t=q:w=1.2:g=3.0,"
        "acompressor=threshold=-16dB:ratio=3.8:attack=4:release=65:makeup=2.2,"
        "aecho=0.88:0.82:28:0.16,"
        "alimiter=limit=0.92:attack=2:release=40"
    ),
    # Standard live character dialogue (brighter, snappy presence + subtle short room)
    "character_present": (
        "highpass=f=90,"
        "equalizer=f=170:t=q:w=1.0:g=1.5,"
        "equalizer=f=3000:t=q:w=1.2:g=4.0,"
        "acompressor=threshold=-15dB:ratio=4.0:attack=3:release=55:makeup=2.4,"
        "aecho=0.88:0.82:26:0.15,"
        "alimiter=limit=0.92:attack=2:release=40"
    ),
}


def load_mono_48k(path: pathlib.Path) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
        capture_output=True, check=True,
    ).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0


def synth_hit() -> np.ndarray:
    """Punchy cinematic sub-bass impact boom."""
    d = int(0.55 * SR)
    t = np.arange(d, dtype=np.float32) / SR
    f = 42.0 + 72.0 * np.exp(-t / 0.045)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)
    sub = np.sin(2 * np.pi * 48.0 * t) * np.exp(-t / 0.24) * 0.55
    rng = np.random.default_rng(11)
    click = rng.standard_normal(d).astype(np.float32) * np.exp(-t / 0.008) * 0.35
    click = np.convolve(click, np.ones(18, dtype=np.float32) / 18.0, mode="same")
    return (body + sub + click) * 0.42


def synth_metallic_clank(scale: float = 1.0, seed: int = 7) -> np.ndarray:
    """Crisp resonant brass/iron lantern clank for ballistic prop drops and bounces."""
    d = int(0.45 * SR)
    t = np.arange(d, dtype=np.float32) / SR
    # Inharmonic brass/metal modal partials
    freqs = [420.0, 915.0, 1480.0, 2310.0, 3420.0]
    decays = [0.16, 0.12, 0.08, 0.05, 0.03]
    amps = [0.40, 0.35, 0.28, 0.20, 0.12]
    sig = np.zeros(d, dtype=np.float32)
    for f0, dec, amp in zip(freqs, decays, amps):
        sig += amp * np.sin(2 * np.pi * (f0 * scale) * t) * np.exp(-t / dec)
    rng = np.random.default_rng(seed)
    burst = rng.standard_normal(d).astype(np.float32) * np.exp(-t / 0.006) * 0.5
    thud = np.sin(2 * np.pi * 110.0 * t) * np.exp(-t / 0.04) * 0.45
    out = np.tanh((sig + burst + thud) * 1.4) * 0.38
    return out.astype(np.float32)


def synth_whoosh() -> np.ndarray:
    d = int(0.75 * SR)
    t = np.arange(d, dtype=np.float32) / SR
    noise = np.random.default_rng(22).standard_normal(d).astype(np.float32)
    dark = np.convolve(noise, np.ones(90, dtype=np.float32) / 90.0, mode="same") * 6.0
    bright = np.convolve(noise, np.ones(10, dtype=np.float32) / 10.0, mode="same") * 2.0
    sweep = np.sin(np.pi * t / 0.75) ** 2
    return ((dark * (1 - sweep) + bright * sweep) * (np.sin(np.pi * t / 0.75) ** 1.5) * 0.32).astype(np.float32)


def synth_cinematic_stereo_bed(n: int, speech_end: float) -> np.ndarray:
    """
    Rich stereo dark-cinematic storyteller underscore (warm minor-key string/synth pad + subtle deep pulse
    that gently builds tension toward the climax and drops cleanly at speech_end).
    """
    t = np.arange(n, dtype=np.float32) / SR
    prog = np.clip(t / max(1.0, speech_end), 0.0, 1.0)
    # D minor -> C major -> Bb major -> A sus4 (cinematic storytelling arc)
    chords = [
        (73.42, 146.83, 220.00, 293.66, 349.23),
        (65.41, 130.81, 196.00, 261.63, 329.63),
        (58.27, 116.54, 174.61, 233.08, 293.66),
        (55.00, 110.00, 164.81, 220.00, 293.66),
    ]
    left = np.zeros(n, dtype=np.float32)
    right = np.zeros(n, dtype=np.float32)
    chord_len = 5.5
    for ci, ch in enumerate(chords):
        phase = ((t / chord_len - ci + 0.5) % len(chords)) - 0.5
        env = np.clip(1.0 - np.abs(phase) * 1.15, 0.0, 1.0) ** 1.4
        for fi, f in enumerate(ch):
            # Subtle stereo detuning for lush cinematic width
            det = 0.0022 * (1 if fi % 2 == 0 else -1)
            w_l = np.sin(2 * np.pi * f * (1 - det) * t) + 0.28 * np.sin(2 * np.pi * 2 * f * (1 - det) * t + 0.4)
            w_r = np.sin(2 * np.pi * f * (1 + det) * t + 0.25) + 0.28 * np.sin(2 * np.pi * 2 * f * (1 + det) * t + 0.9)
            gain = 0.55 if fi == 0 else 0.35
            left += env * w_l * gain
            right += env * w_r * gain

    # Gentle cinematic tension heartbeat pulse in second half
    pulse_env = (0.35 + 0.65 * prog) * (0.5 + 0.5 * np.sin(2 * np.pi * 1.35 * t) ** 4)
    sub_pulse = np.sin(2 * np.pi * 55.0 * t) * pulse_env * 0.28 * (prog ** 1.2)
    left = left * (0.85 + 0.25 * prog) + sub_pulse
    right = right * (0.85 + 0.25 * prog) + sub_pulse

    bed = np.stack([left, right], axis=1)
    # Normalize RMS cleanly
    rms_v = float(np.sqrt(np.mean(bed ** 2) + 1e-12))
    bed *= 0.14 / rms_v
    # Smooth fade in at start; hard dramatic stop right after speech_end
    fi = min(n, int(0.15 * SR))
    bed[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)[:, None]
    stop_i = min(n, int((speech_end + 0.18) * SR))
    if stop_i < n:
        fo = min(stop_i, int(0.08 * SR))
        bed[stop_i - fo:stop_i] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)[:, None]
        bed[stop_i:] = 0.0
    return bed


def compute_ducking_envelope(voice_mono: np.ndarray, segments: list[Segment], n: int) -> np.ndarray:
    """
    Smooth sidechain ducking curve: ducks music by ~-10 dB while speaking, swells cleanly in pauses,
    and drops nearly silent (-24 dB) on dramatic silence beats like 'Nobody breathed.'!
    """
    # Compute 20ms block RMS
    hop = int(0.02 * SR)
    nb = (n + hop - 1) // hop
    padded = np.pad(voice_mono, (0, nb * hop - n))
    blocks = padded.reshape(nb, hop)
    b_rms = np.sqrt(np.mean(blocks ** 2, axis=1) + 1e-12)
    speaking = (b_rms > 0.018).astype(np.float32)

    # Smooth attack (20ms = 1 block) / release (260ms = 13 blocks)
    env = np.zeros(nb, dtype=np.float32)
    cur = 0.0
    for i in range(nb):
        target = float(speaking[i])
        if target > cur:
            cur = cur + (target - cur) * 0.65
        else:
            cur = cur + (target - cur) * 0.10
        env[i] = cur

    # Gain curve: 1.0 in pauses, 0.30 (-10.5 dB) under narration
    gain_b = 1.0 - 0.70 * env
    gain = np.repeat(gain_b, hop)[:n]

    # Extra dramatic drop on suspense silence beats ("Nobody breathed.")
    for seg in segments:
        if seg.is_dramatic_silence:
            i0 = max(0, int((seg.t_start - 0.15) * SR))
            i1 = min(n, int((seg.t_end + 0.45) * SR))
            gain[i0:i1] = np.minimum(gain[i0:i1], 0.06)
    return gain


def collect_extra_sfx(words_data: dict, segments: list[Segment], final_data: dict) -> list[dict]:
    """
    Build smart story-synced SFX cues:
    1) Exact physics-calculated propDrop clank + bounces from final.json!
    2) Dramatic punchline sub-bass booms!
    3) ALL-CAPS sound word stingers + key comedic/action beat SFX!
    """
    extras: list[dict] = []
    words = words_data["words"]

    # 1. Exact ballistic propDrop clank + double bounce from final.json
    fps = float(final_data.get("shots", {}).get("fps", 30))
    t_shot = 0.0
    for shot in final_data.get("shots", {}).get("shots", []):
        for actor in shot.get("actors", []):
            pd = actor.get("propDrop")
            if pd:
                drop_t = t_shot + float(pd.get("dropAt", 6)) / fps
                vy = float(pd.get("vy", 8.0))
                g = 34.0
                y0 = float(actor.get("standY", 0.0)) + 1.35
                t_fall = (vy + math.sqrt(vy * vy + 2.0 * g * y0)) / g
                b1 = drop_t + t_fall
                b2 = b1 + 0.28
                b3 = b2 + 0.15
                extras.append({"t": max(0.0, drop_t), "type": "whoosh_quick", "gain": -2.0, "pan": 0.12})
                extras.append({"t": b1, "type": "_clank1", "gain": 2.5, "pan": -0.15})
                extras.append({"t": b2, "type": "_clank2", "gain": -2.5, "pan": 0.10})
                extras.append({"t": b3, "type": "click", "gain": -3.0, "pan": 0.18})
        t_shot += float(shot.get("frames", 30)) / fps

    # 2. Dramatic punchlines & suspense drops
    for seg in segments:
        if seg.is_dramatic_silence:
            extras.append({"t": max(0.0, seg.t_start - 0.06), "type": "hit", "gain": 1.5, "pan": 0.0})
            extras.append({"t": seg.t_start, "type": "riser_fear", "gain": -4.0, "pan": 0.0})
        elif seg.is_dramatic_punch:
            extras.append({"t": seg.t_start, "type": "hit", "gain": 2.5, "pan": 0.0})
        elif seg.fx_profile == "shout_courtyard":
            extras.append({"t": max(0.0, seg.t_start - 0.04), "type": "pop_b", "gain": -4.0, "pan": seg.pan})

    # 3. Word-level action & ALL-CAPS sound-word stingers
    last_word_sfx_t = -2.0
    for w in words:
        raw = w["w"]
        low = norm_word(raw)
        t = float(w["t"])
        if t - last_word_sfx_t < 0.75:
            continue
        if re.fullmatch(r"[A-Z]{3,}[!?.]*", raw) and low not in ("gps", "vip", "wifi"):
            if any(k in low for k in ("clank", "clang", "ring", "ding", "ping", "clink")):
                extras.append({"t": t, "type": "_clank1", "gain": 3.0, "pan": 0.0})
            elif any(k in low for k in ("splash", "splat")):
                extras.append({"t": t, "type": "splash", "gain": 1.0, "pan": 0.0})
            elif any(k in low for k in ("whoosh", "zip", "zoom")):
                extras.append({"t": t, "type": "whoosh_quick", "gain": 1.0, "pan": 0.0})
            else:
                extras.append({"t": t, "type": "hit", "gain": 2.5, "pan": 0.0})
                extras.append({"t": t, "type": "thunder", "gain": -4.0, "pan": 0.0})
            last_word_sfx_t = t
        elif low in ("sneeze", "sneezed", "cannon", "exploded", "explosion", "thunder"):
            extras.append({"t": t, "type": "thunder", "gain": -2.0, "pan": 0.0})
            extras.append({"t": t, "type": "hit", "gain": 1.0, "pan": 0.0})
            last_word_sfx_t = t
        elif low in ("vanished", "disappeared", "teleported"):
            extras.append({"t": t, "type": "whoosh_air", "gain": -1.0, "pan": 0.0})
            last_word_sfx_t = t
        elif low in ("coin", "coins", "gold", "tax", "receipt", "cash", "price"):
            extras.append({"t": t, "type": "money", "gain": -3.0, "pan": 0.15})
            last_word_sfx_t = t
        elif low in ("splash", "splashed", "water", "ocean", "canal"):
            extras.append({"t": t, "type": "splash", "gain": -3.5, "pan": -0.15})
            last_word_sfx_t = t
        elif low in ("bell", "alarm", "ding", "chime"):
            extras.append({"t": t, "type": "bell_pop", "gain": -2.0, "pan": 0.1})
            last_word_sfx_t = t
        elif low in ("shoved", "tripped", "slammed", "crashed", "dropped"):
            extras.append({"t": t, "type": "hit", "gain": -1.0, "pan": -0.1})
            last_word_sfx_t = t

    return extras


def synthesize_and_mix(
    slug: str,
    video_in: pathlib.Path | None = None,
    video_out: pathlib.Path | None = None,
    audio_out: pathlib.Path | None = None,
    narration_wav_out: pathlib.Path | None = None,
) -> dict:
    proj = STUDIO / "projects" / slug
    script_text = (proj / "script.txt").read_text(encoding="utf-8").strip()
    words_data = json.loads((proj / "words.json").read_text(encoding="utf-8"))
    sounds_data = json.loads((proj / "sounds.json").read_text(encoding="utf-8"))
    final_data = json.loads((proj / "final.json").read_text(encoding="utf-8"))

    fps = float(final_data.get("shots", {}).get("fps", 30))
    total_frames = sum(int(s["frames"]) for s in final_data["shots"]["shots"])
    video_dur = total_frames / fps
    speech_end = float(words_data["speech_end"])
    total_dur = max(video_dur, speech_end + 0.5)
    n_samples = int(math.ceil(total_dur * SR))

    segments = parse_script_segments(script_text, words_data)
    classify_segments(segments)

    kokoro = get_kokoro()
    voice_L = np.zeros(n_samples, dtype=np.float32)
    voice_R = np.zeros(n_samples, dtype=np.float32)
    voice_dry_mono = np.zeros(n_samples, dtype=np.float32)

    seg_reports = []
    for i, seg in enumerate(segments):
        clean_txt = sanitize_for_tts(seg.text)
        if not clean_txt:
            continue

        raw_audio, k_sr = kokoro.create(clean_txt, voice=seg.voice, speed=seg.speed, lang="en-us")
        raw_audio = trim_silence(np.asarray(raw_audio, dtype=np.float32), k_sr)
        nat_dur = len(raw_audio) / float(k_sr)

        # Target window from words.json + slight safe borrow into following gap (never overlapping next segment!)
        base_tgt = max(0.22, seg.t_end - seg.t_start)
        next_start = segments[i + 1].t_start if i + 1 < len(segments) else speech_end + 0.25
        gap_after = max(0.0, next_start - seg.t_end)
        # Allow slightly wider breathing room on dramatic punches / quotes while staying tight to captions
        borrow = min(0.16, gap_after * 0.55)
        max_slot = max(base_tgt, next_start - seg.t_start - 0.04)
        allowed_dur = min(max_slot, base_tgt + borrow)

        ratio = nat_dur / max(0.18, allowed_dur)
        tempo = 1.0
        if ratio > 1.05:
            tempo = min(1.28, ratio)
        elif ratio < 0.78:
            tempo = max(0.93, ratio)

        # Normalize raw segment before FX so every voice hits compressor identically
        seg_rms = float(np.sqrt(np.mean(raw_audio[np.abs(raw_audio) > 0.005] ** 2) + 1e-12)) if np.any(np.abs(raw_audio) > 0.005) else 0.1
        raw_audio = raw_audio * (0.18 / seg_rms)

        af_parts = []
        if abs(tempo - 1.0) > 0.025:
            af_parts.append(build_atempo_chain(tempo))
        af_parts.append(FX_FILTERS[seg.fx_profile])
        af_chain = ",".join(af_parts)

        # Pad tail BEFORE echo/reverb so dramatic echo tails ring out naturally into the pause!
        tail_pad = 0.85 if seg.fx_profile in ("dramatic_punch", "dramatic_silence", "shout_courtyard", "distant_outside") else 0.25
        fx_clip = ffmpeg_filter_wav(raw_audio, k_sr, af_chain, out_sr=SR, pad_tail_s=tail_pad)

        # Match vocal loudness cleanly across character voices
        active = fx_clip[:int(allowed_dur * SR)]
        c_rms = float(np.sqrt(np.mean(active[np.abs(active) > 0.008] ** 2) + 1e-12)) if np.any(np.abs(active) > 0.008) else 0.18
        target_rms = 0.24 if seg.fx_profile != "whisper_intimate" else 0.19
        fx_clip = fx_clip * (target_rms / c_rms)

        # Place on timeline at exact seg.t_start with stereo pan
        i0 = int(seg.t_start * SR)
        avail = n_samples - i0
        if avail <= 0:
            continue
        clip = fx_clip[:avail]
        # Constant-power pan
        angle = (seg.pan + 1.0) * (math.pi / 4.0)
        gL, gR = math.cos(angle), math.sin(angle)
        voice_L[i0:i0 + len(clip)] += clip * gL
        voice_R[i0:i0 + len(clip)] += clip * gR
        # Dry envelope window for ducking (exclude long reverb tail from ducking)
        dry_len = min(len(clip), int((nat_dur / tempo + 0.05) * SR))
        voice_dry_mono[i0:i0 + dry_len] += clip[:dry_len]

        seg_reports.append({
            "idx": seg.idx,
            "t": round(seg.t_start, 2),
            "end": round(seg.t_end, 2),
            "voice": seg.voice,
            "fx": seg.fx_profile,
            "nat_s": round(nat_dur, 2),
            "tgt_s": round(base_tgt, 2),
            "tempo": round(tempo, 2),
            "text": seg.text[:48],
        })

    # Optional narration-only WAV for voice_check.py / debugging
    if narration_wav_out is not None:
        narration_wav_out.parent.mkdir(parents=True, exist_ok=True)
        mono_v = 0.5 * (voice_L + voice_R)
        sf.write(str(narration_wav_out), np.clip(mono_v, -0.99, 0.99), SR, subtype="PCM_16")

    # Build stereo auto-ducking cinematic music bed
    bed = synth_cinematic_stereo_bed(n_samples, speech_end)
    duck = compute_ducking_envelope(voice_dry_mono, segments, n_samples)
    bed_ducked = bed * duck[:, None]

    # Build stereo SFX layer (sounds.json + story-synced ballistic/word SFX)
    sfx_L = np.zeros(n_samples, dtype=np.float32)
    sfx_R = np.zeros(n_samples, dtype=np.float32)
    builtins = {
        "hit": synth_hit,
        "whoosh": synth_whoosh,
        "_clank1": lambda: synth_metallic_clank(1.0, 7),
        "_clank2": lambda: synth_metallic_clank(1.18, 13),
    }
    sfx_cache: dict[str, np.ndarray] = {}

    def get_sfx(kind: str) -> np.ndarray | None:
        if kind in builtins:
            if kind not in sfx_cache:
                sfx_cache[kind] = builtins[kind]()
            return sfx_cache[kind]
        if kind not in sfx_cache:
            p = SFX_DIR / f"{kind}.wav"
            if not p.exists():
                return None
            sfx_cache[kind] = load_mono_48k(p)
        return sfx_cache[kind]

    all_sounds = list(sounds_data) + collect_extra_sfx(words_data, segments, final_data)
    ONE_SHOT_PEAK = 0.28
    LAYER_RMS = 0.038
    sfx_placed = 0

    for si, s in enumerate(all_sounds):
        t0 = float(s["t"])
        if t0 >= speech_end + 0.35:
            continue
        i0 = max(0, int(t0 * SR))
        if i0 >= n_samples:
            continue
        kind = s["type"]
        g = 10 ** (float(s.get("gain", 0.0)) / 20.0)
        pan = float(s.get("pan", (-0.18 if si % 2 == 0 else 0.18) if kind not in ("hit", "thunder") else 0.0))

        c = get_sfx(kind)
        if c is None or len(c) == 0:
            continue

        if s.get("dur"):
            d_samp = int(float(s["dur"]) * SR)
            idx_arr = (i0 + np.arange(d_samp)) % len(c)
            c_rms = float(np.sqrt(np.mean(c[np.abs(c) > 1e-4] ** 2) + 1e-12)) if np.any(np.abs(c) > 1e-4) else 0.1
            w = c[idx_arr] * (LAYER_RMS / c_rms) * g
            fade = min(d_samp // 2, int(0.05 * SR))
            if fade > 1:
                w[:fade] *= np.linspace(0.0, 1.0, fade, dtype=np.float32)
                w[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
        else:
            if kind in builtins:
                w = c * g
            else:
                pk = max(1e-6, float(np.max(np.abs(c))))
                w = c * (ONE_SHOT_PEAK / pk) * g

        w = w[:n_samples - i0]
        ang = (pan + 1.0) * (math.pi / 4.0)
        sfx_L[i0:i0 + len(w)] += w * math.cos(ang)
        sfx_R[i0:i0 + len(w)] += w * math.sin(ang)
        sfx_placed += 1

    # Soft-saturate SFX bus so stacked impacts stay punchy without swallowing voice
    sfx_L = np.tanh(sfx_L / 0.48) * 0.48
    sfx_R = np.tanh(sfx_R / 0.48) * 0.48

    # Sum stereo master mix (voice front & center, ducked bed behind, crisp stereo SFX)
    mix_L = voice_L + bed_ducked[:, 0] + sfx_L
    mix_R = voice_R + bed_ducked[:, 1] + sfx_R
    mix = np.stack([mix_L, mix_R], axis=1)

    # Gentle master glue limiter (preserves voice clarity, zero clipping)
    over = np.abs(mix) > 0.78
    mix[over] = np.sign(mix[over]) * (0.78 + 0.19 * np.tanh((np.abs(mix[over]) - 0.78) / 0.19))

    # Master through ffmpeg loudnorm (-14 LUFS viral Shorts loudness, -1.0 dBTP) -> crisp 192k stereo AAC
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=True) as raw_master:
        sf.write(raw_master.name, np.clip(mix, -0.99, 0.99), SR, subtype="PCM_16")
        if audio_out is None:
            audio_out = proj / "audio" / f"{slug}.m4a"
        audio_out.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run([
            "ffmpeg", "-y", "-v", "error",
            "-i", raw_master.name,
            "-af", "loudnorm=I=-14:TP=-1.0:LRA=9",
            "-c:a", "aac", "-b:a", "192k", "-ar", str(SR), "-ac", "2",
            str(audio_out),
        ], check=True)

    # Optional instant lossless video-copy remux (zero 3D re-render!)
    if video_in is not None and video_out is not None:
        video_out.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run([
            "ffmpeg", "-y", "-v", "error",
            "-i", str(video_in),
            "-i", str(audio_out),
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "copy", "-c:a", "copy",
            "-shortest", "-movflags", "+faststart",
            str(video_out),
        ], check=True)

    return {
        "slug": slug,
        "segments": len(seg_reports),
        "sfx_placed": sfx_placed,
        "duration_s": round(total_dur, 2),
        "audio_out": str(audio_out),
        "video_out": str(video_out) if video_out else None,
        "details": seg_reports,
    }


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("--video-in", type=pathlib.Path)
    ap.add_argument("--video-out", type=pathlib.Path)
    ap.add_argument("--audio-out", type=pathlib.Path)
    ap.add_argument("--narration-wav", type=pathlib.Path)
    args = ap.parse_args()

    res = synthesize_and_mix(
        args.slug,
        video_in=args.video_in,
        video_out=args.video_out,
        audio_out=args.audio_out,
        narration_wav_out=args.narration_wav,
    )
    print(f"DONE {res['slug']}: {res['segments']} voice segments, {res['sfx_placed']} SFX cues, {res['duration_s']}s")
    for s in res["details"]:
        print(f"  [{s['t']:5.2f}-{s['end']:5.2f}s] {s['voice']:<10} {s['fx']:<18} nat={s['nat_s']:4.2f}s tgt={s['tgt_s']:4.2f}s x{s['tempo']:.2f} | {s['text']}")


if __name__ == "__main__":
    main()
