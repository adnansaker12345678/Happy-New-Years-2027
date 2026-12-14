import { useEffect, useRef } from 'react';

interface GoldenGlitterLayerProps {
  reducedMotion: boolean;
}

interface GlitterFlake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  rotation: number;
  rotSpeed: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  flipPhase: number;
  flipSpeed: number;
  twinklePhase: number;
  twinkleSpeed: number;
  spriteIndex: number;
}

const GLITTER_TONES = [
  { core: '#FFF9EC', mid: '#E8C57B', edge: '#B7883E', stroke: 'rgba(138, 96, 38, 0.5)', shape: 'diamond' as const },
  { core: '#FFF6E3', mid: '#DFB66A', edge: '#A67834', stroke: 'rgba(130, 88, 32, 0.48)', shape: 'flake' as const },
  { core: '#FFF2F5', mid: '#F0BAC8', edge: '#C48A5A', stroke: 'rgba(148, 90, 78, 0.42)', shape: 'flake' as const },
  { core: '#FFFBF2', mid: '#EED091', edge: '#C29446', stroke: 'rgba(145, 102, 40, 0.48)', shape: 'spark' as const },
];

function createGlitterSprite(tone: (typeof GLITTER_TONES)[number]): HTMLCanvasElement {
  const size = 28;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const cx = size / 2;
  const cy = size / 2;

  ctx.save();
  ctx.translate(cx, cy);

  // Soft warm golden glow halo
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 12);
  halo.addColorStop(0, 'rgba(255, 244, 214, 0.6)');
  halo.addColorStop(0.5, 'rgba(230, 200, 138, 0.22)');
  halo.addColorStop(1, 'rgba(200, 162, 106, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(-cx, -cy, size, size);

  if (tone.shape === 'spark') {
    // Delicate 4-point zari starlight glint
    ctx.beginPath();
    ctx.moveTo(0, -8.8);
    ctx.quadraticCurveTo(1.2, -1.2, 8.8, 0);
    ctx.quadraticCurveTo(1.2, 1.2, 0, 8.8);
    ctx.quadraticCurveTo(-1.2, 1.2, -8.8, 0);
    ctx.quadraticCurveTo(-1.2, -1.2, 0, -8.8);
    ctx.closePath();
  } else if (tone.shape === 'diamond') {
    // Faceted champagne-gold foil diamond
    ctx.beginPath();
    ctx.moveTo(0, -6.8);
    ctx.lineTo(4.9, 0);
    ctx.lineTo(0, 6.8);
    ctx.lineTo(-4.9, 0);
    ctx.closePath();
  } else {
    // Organic curved metallic zari confetti flake
    ctx.beginPath();
    ctx.moveTo(-5, -3);
    ctx.quadraticCurveTo(0.8, -5.4, 5.4, -1.5);
    ctx.quadraticCurveTo(4.4, 4, -1.2, 4.8);
    ctx.quadraticCurveTo(-5.6, 2.4, -5, -3);
    ctx.closePath();
  }

  const grad = ctx.createLinearGradient(-5, -6, 5, 6);
  grad.addColorStop(0, tone.core);
  grad.addColorStop(0.52, tone.mid);
  grad.addColorStop(1, tone.edge);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = 0.65;
  ctx.strokeStyle = tone.stroke;
  ctx.stroke();

  ctx.restore();
  return canvas;
}

export function GoldenGlitterLayer({ reducedMotion }: GoldenGlitterLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const isMobile = width < 640;
    const count = isMobile ? 38 : 62;
    const sprites = GLITTER_TONES.map(createGlitterSprite);

    const createFlake = (randomY: boolean): GlitterFlake => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -18 - Math.random() * 50,
      vx: -0.08 + Math.random() * 0.16,
      vy: 0.36 + Math.random() * 0.4,
      size: isMobile ? 9 + Math.random() * 6 : 10 + Math.random() * 7,
      alpha: 0.48 + Math.random() * 0.42,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.024,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.016 + Math.random() * 0.018,
      swayAmp: 0.18 + Math.random() * 0.28,
      flipPhase: Math.random() * Math.PI * 2,
      flipSpeed: 0.035 + Math.random() * 0.04,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.04 + Math.random() * 0.05,
      spriteIndex: Math.floor(Math.random() * sprites.length),
    });

    const flakes: GlitterFlake[] = Array.from({ length: count }, () => createFlake(true));

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < Math.min(18, flakes.length); i++) {
        const f = flakes[i];
        ctx.save();
        ctx.globalAlpha = 0.45;
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rotation);
        ctx.drawImage(sprites[f.spriteIndex], -f.size / 2, -f.size / 2, f.size, f.size);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    };

    if (reducedMotion) {
      drawStatic();
      const handleReducedResize = () => {
        resize();
        drawStatic();
      };
      window.addEventListener('resize', handleReducedResize);
      return () => window.removeEventListener('resize', handleReducedResize);
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - lastTime;
      lastTime = now;
      const dt = Math.min(2.5, Math.max(0.25, elapsed / 16.6667));

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.swayPhase += f.swaySpeed * dt;
        f.flipPhase += f.flipSpeed * dt;
        f.twinklePhase += f.twinkleSpeed * dt;
        f.rotation += f.rotSpeed * dt;

        f.x += (f.vx + Math.sin(f.swayPhase) * f.swayAmp) * dt;
        f.y += f.vy * dt;

        if (f.y > height + 24) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (f.x < -24) f.x = width + 20;
        if (f.x > width + 24) f.x = -20;

        const foilFlip = 0.32 + 0.68 * Math.abs(Math.cos(f.flipPhase));
        const glint = 0.6 + 0.4 * Math.sin(f.twinklePhase);

        ctx.save();
        ctx.globalAlpha = f.alpha * glint;
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rotation);
        ctx.scale(1, foilFlip);
        ctx.drawImage(sprites[f.spriteIndex], -f.size / 2, -f.size / 2, f.size, f.size);
        ctx.restore();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('resize', resize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60]"
    />
  );
}
