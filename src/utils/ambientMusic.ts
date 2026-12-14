import {
  createLightweightEcho,
  getMasterBus,
  getSharedAudioContext,
  type LightweightEcho,
} from './audioCore';

/**
 * Glitch-free, silky-smooth romantic background music engine.
 * Pre-renders a seamless 16-second stereo felt-piano + warm cello/string chord loop
 * directly into a PCM AudioBuffer once, then streams it via 1 single AudioBufferSourceNode
 * with zero CPU jitter, zero node spam, and zero stuttering even during 90fps fireworks.
 */
class AmbientMusicEngine {
  private loopBuffer: AudioBuffer | null = null;
  private sourceNode: AudioBufferSourceNode | null = null;
  private musicGain: GainNode | null = null;
  private echo: LightweightEcho | null = null;
  private isPlaying = false;

  private buildRomanticLoopBuffer(ctx: AudioContext): AudioBuffer {
    if (this.loopBuffer && this.loopBuffer.sampleRate === ctx.sampleRate) {
      return this.loopBuffer;
    }

    const sr = ctx.sampleRate;
    const barSec = 2.5;
    const totalBars = 8; // 20-second seamless romantic ballad cycle
    const duration = barSec * totalBars;
    const len = Math.floor(sr * duration);
    const buf = ctx.createBuffer(2, len, sr);
    const left = buf.getChannelData(0);
    const right = buf.getChannelData(1);

    // Tender 8-bar progression in F Major:
    // Fmaj9 -> C/E -> Dm9 -> Bbmaj7 -> Fmaj7/A -> Gm7 -> C9sus4 -> C6
    const bars: Array<{
      bass: number;
      pad: number[];
      melody: Array<{ freq: number; beatOffset: number; dur: number; vel: number }>;
    }> = [
      {
        bass: 87.31, // F2
        pad: [174.61, 261.63, 329.63],
        melody: [
          { freq: 349.23, beatOffset: 0.0, dur: 2.1, vel: 0.18 },
          { freq: 440.0, beatOffset: 0.62, dur: 1.9, vel: 0.19 },
          { freq: 523.25, beatOffset: 1.24, dur: 1.9, vel: 0.2 },
          { freq: 659.25, beatOffset: 1.86, dur: 2.2, vel: 0.21 },
        ],
      },
      {
        bass: 82.41, // E2
        pad: [164.81, 261.63, 392.0],
        melody: [
          { freq: 523.25, beatOffset: 0.0, dur: 2.1, vel: 0.2 },
          { freq: 392.0, beatOffset: 0.62, dur: 1.8, vel: 0.17 },
          { freq: 493.88, beatOffset: 1.24, dur: 1.8, vel: 0.18 },
          { freq: 523.25, beatOffset: 1.86, dur: 2.1, vel: 0.19 },
        ],
      },
      {
        bass: 73.42, // D2
        pad: [146.83, 220.0, 349.23],
        melody: [
          { freq: 587.33, beatOffset: 0.0, dur: 2.2, vel: 0.21 },
          { freq: 440.0, beatOffset: 0.62, dur: 1.8, vel: 0.17 },
          { freq: 523.25, beatOffset: 1.24, dur: 1.9, vel: 0.19 },
          { freq: 698.46, beatOffset: 1.86, dur: 2.2, vel: 0.2 },
        ],
      },
      {
        bass: 116.54, // Bb2
        pad: [233.08, 293.66, 349.23],
        melody: [
          { freq: 659.25, beatOffset: 0.0, dur: 2.0, vel: 0.19 },
          { freq: 587.33, beatOffset: 0.62, dur: 1.9, vel: 0.18 },
          { freq: 440.0, beatOffset: 1.24, dur: 2.0, vel: 0.18 },
          { freq: 392.0, beatOffset: 1.86, dur: 2.1, vel: 0.17 },
        ],
      },
      {
        bass: 110.0, // A2
        pad: [174.61, 220.0, 329.63],
        melody: [
          { freq: 349.23, beatOffset: 0.0, dur: 2.0, vel: 0.18 },
          { freq: 523.25, beatOffset: 0.62, dur: 1.9, vel: 0.19 },
          { freq: 440.0, beatOffset: 1.24, dur: 1.9, vel: 0.18 },
          { freq: 587.33, beatOffset: 1.86, dur: 2.1, vel: 0.2 },
        ],
      },
      {
        bass: 98.0, // G2
        pad: [196.0, 233.08, 293.66],
        melody: [
          { freq: 466.16, beatOffset: 0.0, dur: 2.0, vel: 0.18 },
          { freq: 392.0, beatOffset: 0.62, dur: 1.8, vel: 0.17 },
          { freq: 587.33, beatOffset: 1.24, dur: 1.9, vel: 0.19 },
          { freq: 659.25, beatOffset: 1.86, dur: 2.1, vel: 0.19 },
        ],
      },
      {
        bass: 65.41, // C2
        pad: [130.81, 261.63, 349.23],
        melody: [
          { freq: 587.33, beatOffset: 0.0, dur: 2.0, vel: 0.18 },
          { freq: 523.25, beatOffset: 0.62, dur: 1.9, vel: 0.18 },
          { freq: 440.0, beatOffset: 1.24, dur: 1.9, vel: 0.17 },
          { freq: 392.0, beatOffset: 1.86, dur: 2.0, vel: 0.17 },
        ],
      },
      {
        bass: 65.41, // C2 -> gentle home cadence
        pad: [130.81, 261.63, 329.63],
        melody: [
          { freq: 523.25, beatOffset: 0.0, dur: 2.2, vel: 0.19 },
          { freq: 440.0, beatOffset: 0.72, dur: 2.0, vel: 0.17 },
          { freq: 392.0, beatOffset: 1.45, dur: 2.2, vel: 0.16 },
        ],
      },
    ];

    const addFeltPianoNote = (freq: number, startSec: number, noteDur: number, vel: number, pan: number) => {
      const startSample = Math.floor(startSec * sr);
      const durSamples = Math.floor(noteDur * sr);
      const attackSamples = Math.max(1, Math.floor(0.022 * sr));
      const panL = Math.cos(((pan + 1) * Math.PI) / 4);
      const panR = Math.sin(((pan + 1) * Math.PI) / 4);

      const inc1 = (2 * Math.PI * freq) / sr;
      const inc2 = inc1 * 2;
      const inc3 = inc1 * 3;
      const decay1 = Math.exp(-1 / (sr * noteDur * 0.42));
      const decay2 = Math.exp(-1.8 / sr);
      const decay3 = Math.exp(-4.2 / sr);

      let p1 = 0;
      let p2 = 0;
      let p3 = 0;
      let env1 = vel;
      let env2 = 0.24;
      let env3 = 0.06;

      for (let k = 0; k < durSamples; k++) {
        const idx = (startSample + k) % len;
        const attack = k < attackSamples ? k / attackSamples : 1;

        const sample =
          (Math.sin(p1) + Math.sin(p2) * env2 + Math.sin(p3) * env3) * env1 * attack;

        left[idx] += sample * panL;
        right[idx] += sample * panR;

        p1 += inc1;
        p2 += inc2;
        p3 += inc3;
        env1 *= decay1;
        env2 *= decay2;
        env3 *= decay3;
      }
    };

    const addWarmPadChord = (freqs: number[], startSec: number, durSec: number) => {
      const startSample = Math.floor(startSec * sr);
      const durSamples = Math.floor((durSec + 0.9) * sr);
      const invTotal = 1 / durSamples;
      const countInv = 1 / freqs.length;

      const phasesL = freqs.map(() => 0);
      const phasesR = freqs.map(() => 0);
      const incsL = freqs.map((f) => (2 * Math.PI * f * 0.9985) / sr);
      const incsR = freqs.map((f) => (2 * Math.PI * f * 1.0015) / sr);

      for (let k = 0; k < durSamples; k++) {
        const idx = (startSample + k) % len;
        const env = Math.sin(Math.PI * (k * invTotal)) * 0.032;

        let sumL = 0;
        let sumR = 0;
        for (let f = 0; f < freqs.length; f++) {
          sumL += Math.sin(phasesL[f]);
          sumR += Math.sin(phasesR[f]);
          phasesL[f] += incsL[f];
          phasesR[f] += incsR[f];
        }

        left[idx] += sumL * countInv * env;
        right[idx] += sumR * countInv * env;
      }
    };

    bars.forEach((bar, bIdx) => {
      const barStart = bIdx * barSec;
      addWarmPadChord(bar.pad, barStart, barSec);
      addFeltPianoNote(bar.bass, barStart, barSec + 0.5, 0.16, 0);

      bar.melody.forEach((note, nIdx) => {
        const pan = (nIdx % 2 === 0 ? -0.25 : 0.25);
        addFeltPianoNote(note.freq, barStart + note.beatOffset, note.dur, note.vel, pan);
      });
    });

    // Gentle soft-limiter normalization across the seamless loop
    for (let i = 0; i < len; i++) {
      left[i] = Math.tanh(left[i] * 1.15) * 0.72;
      right[i] = Math.tanh(right[i] * 1.15) * 0.72;
    }

    this.loopBuffer = buf;
    return buf;
  }

  public async start(): Promise<boolean> {
    const ctx = getSharedAudioContext();
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    if (this.isPlaying) return true;
    this.isPlaying = true;

    const bus = getMasterBus(ctx);
    const buffer = this.buildRomanticLoopBuffer(ctx);

    if (!this.musicGain || this.musicGain.context !== ctx) {
      this.musicGain = ctx.createGain();
      this.musicGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      this.musicGain.connect(bus);

      this.echo = createLightweightEcho(ctx, 0.42, 0.24, 1200);
      this.echo.output.gain.setValueAtTime(0.32, ctx.currentTime);
      this.echo.output.connect(this.musicGain);
    }

    if (this.sourceNode) {
      try {
        this.sourceNode.stop();
        this.sourceNode.disconnect();
      } catch {
        // Ignore already-stopped source
      }
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(this.musicGain);
    if (this.echo) {
      source.connect(this.echo.input);
    }

    const now = ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setValueAtTime(0.0001, now);
    this.musicGain.gain.linearRampToValueAtTime(0.75, now + 1.1);

    source.start(now);
    this.sourceNode = source;
    return true;
  }

  public stop(): void {
    this.isPlaying = false;
    const ctx = getSharedAudioContext();
    if (!ctx || !this.musicGain) return;

    const now = ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setValueAtTime(Math.max(this.musicGain.gain.value, 0.0001), now);
    this.musicGain.gain.linearRampToValueAtTime(0.0001, now + 0.55);

    const oldSource = this.sourceNode;
    this.sourceNode = null;
    if (oldSource) {
      window.setTimeout(() => {
        if (!this.isPlaying) {
          try {
            oldSource.stop();
            oldSource.disconnect();
          } catch {
            // Ignore cleanup errors
          }
        }
      }, 600);
    }
  }

  public async toggle(): Promise<boolean> {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    return this.start();
  }
}

export const ambientMusic = new AmbientMusicEngine();
