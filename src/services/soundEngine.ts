/**
 * Procedural Web Audio Cozy Christmas Sound Engine
 * Zero external audio assets needed:
 * - Soft lo-fi Christmas music-box melody loop (celesta/bell synthesis)
 * - Gentle crackling fireplace hearth ambience (filtered noise + warm wood pops)
 * - Tactile procedural SFX (chime, sparkle, paper rustle, pop, camera shutter)
 */

// Cozy waltz-like holiday music-box melody (frequencies in Hz, null = rest)
// Warm F-major / C-major nostalgic music-box lullaby
const MUSIC_BOX_NOTES: Array<{ freq: number; harmony?: number; dur: number }> = [
  { freq: 523.25, harmony: 261.63, dur: 0.65 }, // C5
  { freq: 587.33, dur: 0.35 },                  // D5
  { freq: 523.25, dur: 0.55 },                  // C5
  { freq: 440.0, harmony: 220.0, dur: 0.95 },   // A4
  { freq: 523.25, harmony: 261.63, dur: 0.65 }, // C5
  { freq: 587.33, dur: 0.35 },                  // D5
  { freq: 523.25, dur: 0.55 },                  // C5
  { freq: 440.0, harmony: 174.61, dur: 0.95 },  // A4
  { freq: 698.46, harmony: 349.23, dur: 0.7 },  // F5
  { freq: 698.46, dur: 0.45 },                  // F5
  { freq: 587.33, harmony: 293.66, dur: 0.9 },  // D5
  { freq: 659.25, harmony: 329.63, dur: 0.7 },  // E5
  { freq: 659.25, dur: 0.45 },                  // E5
  { freq: 523.25, harmony: 261.63, dur: 0.95 }, // C5
  { freq: 587.33, harmony: 233.08, dur: 0.65 }, // D5
  { freq: 587.33, dur: 0.4 },                   // D5
  { freq: 698.46, dur: 0.5 },                   // F5
  { freq: 659.25, dur: 0.45 },                  // E5
  { freq: 587.33, dur: 0.5 },                   // D5
  { freq: 523.25, harmony: 261.63, dur: 0.6 },  // C5
  { freq: 587.33, dur: 0.4 },                   // D5
  { freq: 523.25, dur: 0.5 },                   // C5
  { freq: 440.0, harmony: 174.61, dur: 1.15 },  // A4
  { freq: 392.0, harmony: 196.0, dur: 0.75 },   // G4
  { freq: 440.0, dur: 0.5 },                    // A4
  { freq: 523.25, harmony: 174.61, dur: 1.4 },  // C5 (warm resolve)
];

class CozySoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private muted = false;
  private initialized = false;
  private musicTimer: number | null = null;
  private crackleTimer: number | null = null;
  private noteIndex = 0;

  /** Lazily unlock Web Audio API on first user pointer/keyboard gesture */
  public unlock(): void {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.75;
      this.masterGain.connect(this.ctx.destination);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.5;
      this.ambientGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.85;
      this.sfxGain.connect(this.masterGain);

      this.initialized = true;
      this.startFireplaceAmbience();
      this.startMusicBoxLoop();
    } catch {
      // Gracefully stay silent if browser blocks audio
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (!this.initialized && !mute) {
      this.unlock();
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(mute ? 0 : 0.75, now + 0.15);
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private startFireplaceAmbience(): void {
    if (!this.ctx || !this.ambientGain) return;

    // 1. Soft continuous hearth brown-noise rumble
    const bufferSize = this.ctx.sampleRate * 3;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.4;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;

    const rumbleGain = this.ctx.createGain();
    rumbleGain.gain.value = 0.14;

    source.connect(filter);
    filter.connect(rumbleGain);
    rumbleGain.connect(this.ambientGain);
    source.start();

    // 2. Random soft fireplace wood crackles
    const scheduleCrackle = () => {
      if (!this.ctx || !this.ambientGain) return;
      if (!this.muted && this.ctx.state === 'running') {
        this.triggerWoodCrackle();
      }
      const nextMs = 180 + Math.random() * 950;
      this.crackleTimer = window.setTimeout(scheduleCrackle, nextMs);
    };
    scheduleCrackle();
  }

  private triggerWoodCrackle(): void {
    if (!this.ctx || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * (0.008 + Math.random() * 0.016));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1100 + Math.random() * 2400;
    bp.Q.value = 2.2;

    const g = this.ctx.createGain();
    g.gain.value = 0.035 + Math.random() * 0.055;

    src.connect(bp);
    bp.connect(g);
    g.connect(this.ambientGain);
    src.start(now);
  }

  private startMusicBoxLoop(): void {
    const playNext = () => {
      if (!this.ctx || !this.ambientGain) return;
      const step = MUSIC_BOX_NOTES[this.noteIndex % MUSIC_BOX_NOTES.length];
      this.noteIndex += 1;

      if (!this.muted && this.ctx.state === 'running') {
        this.playMusicBoxTone(step.freq, 0.085, 1.5);
        if (step.harmony) {
          this.playMusicBoxTone(step.harmony, 0.045, 1.9);
        }
      }
      this.musicTimer = window.setTimeout(playNext, step.dur * 1000);
    };

    this.musicTimer = window.setTimeout(playNext, 500);
  }

  private playMusicBoxTone(freq: number, volume: number, decaySec: number): void {
    if (!this.ctx || !this.ambientGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overtoneGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + decaySec);

    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.linearRampToValueAtTime(volume * 0.22, now + 0.008);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + decaySec * 0.45);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    gain.connect(filter);
    overtoneGain.connect(filter);
    filter.connect(this.ambientGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + decaySec + 0.05);
    overtone.stop(now + decaySec + 0.05);
  }

  /** Gentle magical bell chime when placing an ornament */
  public playChime(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const freqs = [1046.5, 1318.5, 1567.98]; // C6, E6, G6 sparkle triad

    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(f, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.11 / (idx + 1), t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.7);
    });
  }

  /** Shimmering ascending sparkle when toggling fairy lights or room ambiance */
  public playSparkle(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [880, 1174.66, 1396.91, 1760, 2093];

    notes.forEach((f, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.045;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  /** Warm paper rustle when opening or sealing a greeting card */
  public playPaperRustle(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const dur = 0.26;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env * 0.6;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(3200, now + dur);
    filter.Q.value = 1.4;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
  }

  /** Cozy pop for buttons, heart reactions, and small UI actions */
  public playPop(pitch = 620): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.42, now + 0.075);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.1, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  /** Vintage Polaroid shutter snap */
  public playCameraShutter(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;

    // Mechanical shutter click
    const len = Math.floor(this.ctx.sampleRate * 0.06);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.18));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 900;

    const g = this.ctx.createGain();
    g.gain.value = 0.24;
    src.connect(hp);
    hp.connect(g);
    g.connect(this.sfxGain);
    src.start(now);

    // Subtle film eject whirr
    const whirr = this.ctx.createOscillator();
    const wg = this.ctx.createGain();
    whirr.type = 'sawtooth';
    whirr.frequency.setValueAtTime(140, now + 0.07);
    whirr.frequency.linearRampToValueAtTime(210, now + 0.34);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;

    wg.gain.setValueAtTime(0.001, now + 0.07);
    wg.gain.linearRampToValueAtTime(0.035, now + 0.12);
    wg.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    whirr.connect(lp);
    lp.connect(wg);
    wg.connect(this.sfxGain);
    whirr.start(now + 0.07);
    whirr.stop(now + 0.4);
  }

  public dispose(): void {
    if (this.musicTimer) window.clearTimeout(this.musicTimer);
    if (this.crackleTimer) window.clearTimeout(this.crackleTimer);
  }
}

export const soundEngine = new CozySoundEngine();
