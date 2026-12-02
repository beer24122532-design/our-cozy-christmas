/**
 * Cozy Christmas Sound Engine
 * - Bundled Christmas playlist from public/audio (looped through Web Audio)
 * - Gentle crackling fireplace hearth ambience (filtered noise + warm wood pops)
 * - Tactile procedural SFX (chime, sparkle, paper rustle, pop, camera shutter)
 */

const STORAGE_KEY_MUSIC_VOL = 'cozy_christmas_music_volume';
const DEFAULT_MUSIC_VOLUME = 0.5;
const MAX_MUSIC_GAIN = 0.55;

function loadSavedMusicVolume(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_MUSIC_VOL);
    if (raw !== null) {
      const parsed = Number.parseFloat(raw);
      if (Number.isFinite(parsed)) {
        return Math.round(Math.max(0, Math.min(1, parsed)) * 100) / 100;
      }
    }
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
  return DEFAULT_MUSIC_VOLUME;
}

class CozySoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicAudio: HTMLAudioElement | null = null;
  private musicSource: MediaElementAudioSourceNode | null = null;

  private muted = false;
  private musicVolume = loadSavedMusicVolume();
  private initialized = false;
  private crackleTimer: number | null = null;

  private computeMusicGain(): number {
    if (this.musicVolume <= 0) return 0;
    return Math.pow(this.musicVolume, 1.6) * MAX_MUSIC_GAIN;
  }

  private saveMusicVolume(): void {
    try {
      window.localStorage.setItem(STORAGE_KEY_MUSIC_VOL, String(this.musicVolume));
    } catch {
      // Ignore storage errors
    }
  }

  /** Lazily unlock Web Audio API on first user pointer/keyboard gesture */
  public unlock(): void {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.ensurePlaylistPlaying();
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

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.computeMusicGain();
      this.musicGain.connect(this.masterGain);

      this.initialized = true;
      this.startFireplaceAmbience();
      this.startPlaylistMusic();
    } catch {
      // Gracefully stay silent if browser blocks audio
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  public setMusicVolume(volume: number): number {
    const clamped = Math.round(Math.max(0, Math.min(1, volume)) * 100) / 100;
    this.musicVolume = clamped;
    this.saveMusicVolume();

    if (clamped > 0) {
      if (!this.initialized) {
        this.unlock();
      } else if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      if (this.muted) {
        this.muted = false;
        if (this.ctx && this.masterGain) {
          const now = this.ctx.currentTime;
          this.masterGain.gain.cancelScheduledValues(now);
          this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
          this.masterGain.gain.linearRampToValueAtTime(0.75, now + 0.12);
        }
      }

      this.ensurePlaylistPlaying();
    }

    const targetGain = this.computeMusicGain();
    if (this.ctx && this.musicGain) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setValueAtTime(this.musicGain.gain.value, now);
      this.musicGain.gain.linearRampToValueAtTime(targetGain, now + 0.08);
    } else if (this.musicAudio && !this.musicSource) {
      this.musicAudio.volume = Math.min(1, targetGain);
    }

    return this.musicVolume;
  }

  public adjustMusicVolume(delta: number): number {
    if (this.muted) {
      const base = this.musicVolume <= 0 ? 0.3 : this.musicVolume;
      const next = delta < 0 ? Math.max(0.1, base + delta) : Math.min(1, base + delta);
      return this.setMusicVolume(next);
    }
    return this.setMusicVolume(this.musicVolume + delta);
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (!mute && this.musicVolume <= 0) {
      this.musicVolume = 0.3;
      this.saveMusicVolume();
      if (this.ctx && this.musicGain) {
        const now = this.ctx.currentTime;
        this.musicGain.gain.cancelScheduledValues(now);
        this.musicGain.gain.setValueAtTime(this.musicGain.gain.value, now);
        this.musicGain.gain.linearRampToValueAtTime(this.computeMusicGain(), now + 0.1);
      }
    }
    if (!this.initialized && !mute) {
      this.unlock();
    }
    if (!mute) this.ensurePlaylistPlaying();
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

  private startPlaylistMusic(): void {
    if (!this.ctx || !this.musicGain || this.musicAudio) return;

    try {
      const audio = new Audio(`${import.meta.env.BASE_URL}audio/christmas-playlist.mp3`);
      audio.loop = true;
      audio.preload = 'auto';
      this.musicAudio = audio;

      // Route the playlist through the shared master gain so the mute button
      // fades it together with the fireplace ambience and sound effects.
      this.musicSource = this.ctx.createMediaElementSource(audio);
      this.musicSource.connect(this.musicGain);

      this.ensurePlaylistPlaying();
    } catch {
      // If the browser cannot create a media source, keep the room silent.
    }
  }

  private ensurePlaylistPlaying(): void {
    const audio = this.musicAudio;
    if (!audio || !audio.paused) return;
    void audio.play().catch(() => {
      // Autoplay can stay blocked until the next user gesture; unlock retries.
    });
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

  /** Cute gentle cat meow-purr when petting the sleeping cat */
  public playMeow(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(460, now + 0.34);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  /** Happy little corgi yip/bark when tapping the corgi */
  public playWoof(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.13].forEach((offset) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + offset;
      osc.frequency.setValueAtTime(340, t);
      osc.frequency.exponentialRampToValueAtTime(510, t + 0.045);
      osc.frequency.exponentialRampToValueAtTime(240, t + 0.1);

      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);

      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  /** Warm crackling whoosh when stoking the fireplace */
  public playFireStoke(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.38);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, now);
    lp.frequency.exponentialRampToValueAtTime(1400, now + 0.15);
    lp.frequency.exponentialRampToValueAtTime(320, now + 0.38);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    src.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
  }

  /** Skip forward in the bundled Christmas playlist when tapping the vinyl player */
  public skipPlaylistSegment(): void {
    this.unlock();
    this.playSparkle();
    if (this.musicAudio && Number.isFinite(this.musicAudio.duration) && this.musicAudio.duration > 60) {
      const nextTime = (this.musicAudio.currentTime + 65) % this.musicAudio.duration;
      this.musicAudio.currentTime = nextTime;
      if (this.musicAudio.paused && !this.muted && this.musicVolume > 0) {
        this.musicAudio.play().catch(() => {});
      }
    }
  }

  public dispose(): void {
    if (this.crackleTimer) window.clearTimeout(this.crackleTimer);
    if (this.musicAudio) {
      this.musicAudio.pause();
      this.musicAudio.src = '';
      this.musicAudio = null;
    }
    this.musicSource?.disconnect();
    this.musicSource = null;
  }
}

export const soundEngine = new CozySoundEngine();
