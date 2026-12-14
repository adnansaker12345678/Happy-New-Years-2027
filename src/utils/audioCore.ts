/**
 * Ultra-lightweight shared Web Audio core:
 * - Single shared AudioContext with master DynamicsCompressor (prevents clipping/crackling)
 * - Lightweight feedback delay (zero heavy ConvolverNode CPU spikes)
 * - Pre-baked realistic firework & paper PCM AudioBuffers generated once for 90fps+ smoothness
 */

let sharedCtx: AudioContext | null = null;
let masterBus: DynamicsCompressorNode | null = null;

export function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  if (!sharedCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    sharedCtx = new AudioCtx();
  }

  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume();
  }

  return sharedCtx;
}

export function getMasterBus(ctx: AudioContext): DynamicsCompressorNode {
  if (masterBus && masterBus.context === ctx) {
    return masterBus;
  }

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-14, ctx.currentTime);
  compressor.knee.setValueAtTime(18, ctx.currentTime);
  compressor.ratio.setValueAtTime(4, ctx.currentTime);
  compressor.attack.setValueAtTime(0.005, ctx.currentTime);
  compressor.release.setValueAtTime(0.18, ctx.currentTime);
  compressor.connect(ctx.destination);

  masterBus = compressor;
  return compressor;
}

export interface LightweightEcho {
  input: GainNode;
  output: GainNode;
}

export function createLightweightEcho(
  ctx: AudioContext,
  delaySec = 0.36,
  feedbackAmt = 0.28,
  cutoffHz = 1350
): LightweightEcho {
  const input = ctx.createGain();
  const output = ctx.createGain();

  const delay = ctx.createDelay(1.0);
  delay.delayTime.setValueAtTime(delaySec, ctx.currentTime);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(cutoffHz, ctx.currentTime);

  const feedback = ctx.createGain();
  feedback.gain.setValueAtTime(feedbackAmt, ctx.currentTime);

  input.connect(delay);
  delay.connect(filter);
  filter.connect(feedback);
  feedback.connect(delay);
  filter.connect(output);

  return { input, output };
}
