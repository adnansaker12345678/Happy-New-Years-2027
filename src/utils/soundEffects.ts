import {
  createLightweightEcho,
  getMasterBus,
  getSharedAudioContext,
  type LightweightEcho,
} from './audioCore';

/**
 * High-performance Web Audio sound effects engine:
 * Pre-renders studio-grade multi-layered outdoor firework explosions
 * (mortar launch, flash crack, sub-bass sky boom, horizon echoes, willow sizzle, & starry crackle)
 * into stereo PCM AudioBuffers once at init.
 * Runtime playback uses a single AudioBufferSourceNode + spatial StereoPanner = zero lag at 90fps+.
 */
class SoundEffectsEngine {
  private isMuted = false;
  private echo: LightweightEcho | null = null;
  private burstBuffers: AudioBuffer[] = [];
  private launchBuffers: AudioBuffer[] = [];
  private paperBuffer: AudioBuffer | null = null;
  private initializedCtx: AudioContext | null = null;
  private lastBurstAt = 0;

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
  }

  private ensureAssets(ctx: AudioContext): void {
    if (this.initializedCtx === ctx && this.burstBuffers.length > 0) return;
    this.initializedCtx = ctx;

    const bus = getMasterBus(ctx);
    const echo = createLightweightEcho(ctx, 0.28, 0.22, 1600);
    echo.output.gain.setValueAtTime(0.32, ctx.currentTime);
    echo.output.connect(bus);
    this.echo = echo;

    // 3 distinct authentic firework shell types:
    // 0: Peony Sky Shell (round deep boom + open-sky echo + delicate spark rain)
    // 1: Crackling Chrysanthemum Shell (crisp snap + deep boom + stereo starry crackle cluster)
    // 2: Golden Willow Shell (deep velvety boom + long cascading spark-rain hiss)
    this.burstBuffers = [
      this.bakeFireworkBurstBuffer(ctx, 1.0, 'peony'),
      this.bakeFireworkBurstBuffer(ctx, 0.92, 'chrysanthemum'),
      this.bakeFireworkBurstBuffer(ctx, 1.08, 'willow'),
    ];

    // 2 rocket launch propellant hiss + mortar tube pop buffers
    this.launchBuffers = [
      this.bakeLaunchBuffer(ctx, 0.94),
      this.bakeLaunchBuffer(ctx, 1.08),
    ];

    this.paperBuffer = this.bakePaperSlideBuffer(ctx);
  }

  private bakeLaunchBuffer(ctx: AudioContext, pitchScale: number): AudioBuffer {
    const sr = ctx.sampleRate;
    const duration = 0.65;
    const len = Math.floor(sr * duration);
    const buf = ctx.createBuffer(1, len, sr);
    const ch = buf.getChannelData(0);

    let lp1 = 0;
    let lp2 = 0;
    let prevWhite = 0;
    let thumpPhase = 0;

    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const progress = t / duration;

      // Subtle hollow mortar launch "thump" in first 45ms
      let mortar = 0;
      if (t < 0.055) {
        const mFreq = 115 - 65 * (t / 0.055);
        thumpPhase += (2 * Math.PI * mFreq) / sr;
        mortar = Math.sin(thumpPhase) * Math.exp(-t / 0.016) * 0.28;
      }

      // Rising aerodynamic propellant fizzle/whistle
      const white = Math.random() * 2 - 1;
      const hp = white - prevWhite * 0.9;
      prevWhite = white;

      const flutter = 1 + 0.08 * Math.sin(2 * Math.PI * 34 * t);
      const centerHz = (620 + progress * 1650) * pitchScale * flutter;
      const alpha = Math.min(0.85, (2 * Math.PI * centerHz) / sr);
      lp1 += alpha * (hp - lp1);
      lp2 += alpha * 0.72 * (lp1 - lp2);

      const env = Math.sin(Math.PI * Math.pow(progress, 0.6)) * Math.exp(-t * 1.15);
      ch[i] = Math.tanh((mortar + lp2 * 2.1 * env) * 0.9) * 0.42;
    }

    return buf;
  }

  private bakeFireworkBurstBuffer(
    ctx: AudioContext,
    pitchScale: number,
    style: 'peony' | 'chrysanthemum' | 'willow'
  ): AudioBuffer {
    const sr = ctx.sampleRate;
    const duration = style === 'willow' ? 2.35 : 2.15;
    const len = Math.floor(sr * duration);
    const buf = ctx.createBuffer(2, len, sr);
    const left = buf.getChannelData(0);
    const right = buf.getChannelData(1);

    let boomPhase = 0;
    let subPhase = 0;
    let airLpL = 0;
    let airLpR = 0;
    let brownL = 0;
    let brownR = 0;
    let sizzleHpL = 0;
    let sizzleHpR = 0;
    let prevWL = 0;
    let prevWR = 0;

    // Pre-generate authentic starburst crackle micro-pops
    const crackles: Array<{ sampleIdx: number; lenSamples: number; amp: number; pan: number }> = [];
    const crackleCount =
      style === 'chrysanthemum' ? 54 : style === 'peony' ? 18 : 26;

    for (let c = 0; c < crackleCount; c++) {
      const delaySec =
        style === 'chrysanthemum'
          ? 0.24 + Math.pow(Math.random(), 0.95) * 1.1
          : 0.3 + Math.random() * 1.15;
      const sampleIdx = Math.floor(delaySec * sr);
      const lenSamples = Math.floor((0.004 + Math.random() * 0.009) * sr);
      const baseAmp = style === 'chrysanthemum' ? 0.28 : 0.14;
      const amp = (baseAmp * 0.6 + Math.random() * baseAmp) * Math.max(0.2, 1 - delaySec * 0.5);
      const pan = Math.random() * 2 - 1;
      if (sampleIdx + lenSamples < len) {
        crackles.push({ sampleIdx, lenSamples, amp, pan });
      }
    }

    for (let i = 0; i < len; i++) {
      const t = i / sr;

      // 1. Crisp flash-powder shell break snap (0 - 22ms)
      const snapEnv = Math.exp(-t / 0.0075);
      const snapL = (Math.random() * 2 - 1) * snapEnv * 0.72;
      const snapR = (Math.random() * 2 - 1) * snapEnv * 0.72;

      // 2. Deep resonant sub-bass + round outdoor pressure boom
      const boomFreq = 112 * pitchScale - 84 * (1 - Math.exp(-t / 0.08));
      boomPhase += (2 * Math.PI * Math.max(26, boomFreq)) / sr;
      subPhase += (2 * Math.PI * Math.max(22, boomFreq * 0.55)) / sr;
      const boomEnv = Math.min(1, t / 0.0045) * Math.exp(-t / 0.18);
      const boom =
        (Math.sin(boomPhase) * 0.68 + Math.sin(subPhase) * 0.32) * boomEnv * 0.78;

      // 3. Open night-sky air roar sweeping downward
      const wL = Math.random() * 2 - 1;
      const wR = Math.random() * 2 - 1;
      brownL = brownL * 0.89 + wL * 0.11;
      brownR = brownR * 0.89 + wR * 0.11;

      const cutoff = 3800 * Math.exp(-t * 2.3) + 110;
      const alpha = Math.min(0.9, (2 * Math.PI * cutoff) / sr);
      airLpL += alpha * (wL * 0.52 + brownL * 1.6 - airLpL);
      airLpR += alpha * (wR * 0.52 + brownR * 1.6 - airLpR);

      const roarEnv = Math.min(1, t / 0.012) * Math.exp(-t / 0.45);
      const skyTailEnv = Math.exp(-t / 0.88) * 0.26;

      // 4. Silky cascading spark-rain hiss ("willow sizzle")
      const hpL = wL - prevWL * 0.94;
      const hpR = wR - prevWR * 0.94;
      prevWL = wL;
      prevWR = wR;
      sizzleHpL = sizzleHpL * 0.55 + hpL * 0.45;
      sizzleHpR = sizzleHpR * 0.55 + hpR * 0.45;

      const sizzleWindow =
        t > 0.08 ? Math.min(1, (t - 0.08) / 0.14) * Math.exp(-(t - 0.08) / (style === 'willow' ? 0.92 : 0.45)) : 0;
      const sizzleLevel = style === 'willow' ? 0.16 : 0.075;

      left[i] = boom + snapL + airLpL * (roarEnv + skyTailEnv) + sizzleHpL * sizzleWindow * sizzleLevel;
      right[i] = boom + snapR + airLpR * (roarEnv + skyTailEnv) + sizzleHpR * sizzleWindow * sizzleLevel;
    }

    // 5. Add subtle open-sky horizon reflection echoes (185ms & 370ms)
    const echo1Samples = Math.floor(0.185 * sr);
    const echo2Samples = Math.floor(0.37 * sr);
    for (let i = len - 1; i >= echo2Samples; i--) {
      left[i] += right[i - echo1Samples] * 0.16 + left[i - echo2Samples] * 0.07;
      right[i] += left[i - echo1Samples] * 0.16 + right[i - echo2Samples] * 0.07;
    }

    // 6. Mix crisp stereo star-crackle micro-pops
    for (const cr of crackles) {
      let prev = 0;
      const panL = Math.cos(((cr.pan + 1) * Math.PI) / 4);
      const panR = Math.sin(((cr.pan + 1) * Math.PI) / 4);

      for (let k = 0; k < cr.lenSamples; k++) {
        const idx = cr.sampleIdx + k;
        const env = Math.exp(-k / (cr.lenSamples * 0.32));
        const white = Math.random() * 2 - 1;
        const spark = (white - prev * 0.88) * env * cr.amp;
        prev = white;

        left[idx] += spark * panL;
        right[idx] += spark * panR;
      }
    }

    // Warm final limiter
    for (let i = 0; i < len; i++) {
      left[i] = Math.tanh(left[i] * 0.92) * 0.8;
      right[i] = Math.tanh(right[i] * 0.92) * 0.8;
    }

    return buf;
  }

  private bakePaperSlideBuffer(ctx: AudioContext): AudioBuffer {
    const sr = ctx.sampleRate;
    const duration = 0.58;
    const len = Math.floor(sr * duration);
    const buf = ctx.createBuffer(1, len, sr);
    const ch = buf.getChannelData(0);

    let lp = 0;
    let prev = 0;

    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const white = Math.random() * 2 - 1;
      const hp = white - prev * 0.82;
      prev = white;

      const cutoff = t < 0.08 ? 1100 : 2100 - (t - 0.08) * 2200;
      const alpha = Math.min(0.85, (2 * Math.PI * Math.max(400, cutoff)) / sr);
      lp += alpha * (hp - lp);

      const sealTap = t < 0.045 ? Math.exp(-t / 0.012) * 0.45 : 0;
      const slideEnv =
        t >= 0.06
          ? Math.sin(Math.PI * Math.min(1, (t - 0.06) / 0.48)) * 0.65
          : 0;

      ch[i] = lp * (sealTap + slideEnv) * 0.32;
    }

    return buf;
  }

  private playAcousticNote(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number
  ) {
    const bus = getMasterBus(ctx);
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    const harmonic = ctx.createOscillator();
    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, startTime);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.14, startTime);
    harmGain.gain.exponentialRampToValueAtTime(0.01, startTime + duration * 0.5);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    harmonic.connect(harmGain);
    harmGain.connect(gain);

    gain.connect(bus);
    if (this.echo) {
      gain.connect(this.echo.input);
    }

    osc.start(startTime);
    harmonic.start(startTime);
    osc.stop(startTime + duration + 0.04);
    harmonic.stop(startTime + duration + 0.04);
  }

  public playSoftTap(): void {
    if (this.isMuted) return;
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    this.ensureAssets(ctx);

    this.playAcousticNote(ctx, 659.25, ctx.currentTime, 0.22, 0.032);
  }

  public playButtonAdvance(): void {
    if (this.isMuted) return;
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    this.ensureAssets(ctx);

    const now = ctx.currentTime;
    const notes = [349.23, 440.0, 523.25, 698.46];
    notes.forEach((freq, idx) => {
      this.playAcousticNote(ctx, freq, now + idx * 0.055, 0.72, 0.038);
    });
  }

  /** Spatialized rocket launch mortar + rising propellant hiss */
  public playFireworkLaunch(distant = false, pan = 0): void {
    if (this.isMuted) return;
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    this.ensureAssets(ctx);
    if (this.launchBuffers.length === 0) return;

    const src = ctx.createBufferSource();
    src.buffer = this.launchBuffers[Math.floor(Math.random() * this.launchBuffers.length)];
    src.playbackRate.value = 0.94 + Math.random() * 0.14;

    const gain = ctx.createGain();
    gain.gain.value = distant ? 0.18 : 0.34;

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.8, Math.min(0.8, pan));
      src.connect(gain);
      gain.connect(panner);
      panner.connect(getMasterBus(ctx));
    } else {
      src.connect(gain);
      gain.connect(getMasterBus(ctx));
    }

    src.start(ctx.currentTime);
  }

  /** Spatialized multi-layered outdoor firework burst with natural anti-stacking */
  public playFireworkBurst(distant = false, pan = 0): void {
    if (this.isMuted) return;
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    this.ensureAssets(ctx);
    if (this.burstBuffers.length === 0) return;

    const nowMs = performance.now();
    if (nowMs - this.lastBurstAt < 85 && distant) return;
    this.lastBurstAt = nowMs;

    const src = ctx.createBufferSource();
    src.buffer = this.burstBuffers[Math.floor(Math.random() * this.burstBuffers.length)];
    src.playbackRate.value = 0.93 + Math.random() * 0.14;

    const gain = ctx.createGain();
    gain.gain.value = distant ? 0.28 : 0.58;

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.85, Math.min(0.85, pan));
      src.connect(gain);
      gain.connect(panner);
      panner.connect(getMasterBus(ctx));
    } else {
      src.connect(gain);
      gain.connect(getMasterBus(ctx));
    }

    src.start(ctx.currentTime);
  }

  public playEnvelopeOpen(): void {
    if (this.isMuted) return;
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    this.ensureAssets(ctx);

    const now = ctx.currentTime;
    if (this.paperBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.paperBuffer;
      const gain = ctx.createGain();
      gain.gain.value = 0.36;
      src.connect(gain);
      gain.connect(getMasterBus(ctx));
      src.start(now);
    }

    this.playAcousticNote(ctx, 440.0, now + 0.2, 0.72, 0.032);
    this.playAcousticNote(ctx, 523.25, now + 0.3, 0.85, 0.032);
    this.playAcousticNote(ctx, 659.25, now + 0.4, 0.95, 0.034);
  }

  public playCelebrationChord(): void {
    if (this.isMuted) return;
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    this.ensureAssets(ctx);

    const now = ctx.currentTime;
    const notes = [261.63, 349.23, 440.0, 523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      this.playAcousticNote(ctx, freq, now + idx * 0.075, 1.35, 0.035);
    });
  }

  public playReplayChime(): void {
    if (this.isMuted) return;
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    this.ensureAssets(ctx);

    const now = ctx.currentTime;
    this.playAcousticNote(ctx, 659.25, now, 0.5, 0.032);
    this.playAcousticNote(ctx, 523.25, now + 0.08, 0.58, 0.032);
    this.playAcousticNote(ctx, 349.23, now + 0.16, 0.75, 0.035);
  }

  public playGiftBoxOpen(): void {
    if (this.isMuted) return;
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    this.ensureAssets(ctx);

    const now = ctx.currentTime;
    const notes = [440.0, 554.37, 659.25, 880.0];
    notes.forEach((freq, idx) => {
      this.playAcousticNote(ctx, freq, now + idx * 0.065, 0.9, 0.03);
    });
  }

  public playWishStarChime(): void {
    if (this.isMuted) return;
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    this.ensureAssets(ctx);

    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 880.0, 1174.66, 1318.51];
    notes.forEach((freq, idx) => {
      this.playAcousticNote(ctx, freq, now + idx * 0.055, 1.05, 0.026);
    });
  }
}

export const soundEffects = new SoundEffectsEngine();
