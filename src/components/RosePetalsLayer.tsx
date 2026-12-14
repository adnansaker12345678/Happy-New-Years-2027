import { useEffect, useRef } from 'react';

interface RosePetalsLayerProps {
  density?: 'whisper' | 'soft';
  reducedMotion: boolean;
}

interface Petal {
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
  spriteIndex: number;
}

const PETAL_TONES = [
  { inner: '#FCE6EC', mid: '#F4C1CE', outer: '#E59FB2', edge: 'rgba(196, 114, 136, 0.28)' },
  { inner: '#FAF0F2', mid: '#F7D2DC', outer: '#EBAEC0', edge: 'rgba(200, 140, 158, 0.24)' },
  { inner: '#FDE8EE', mid: '#F1B4C4', outer: '#DF8FA4', edge: 'rgba(181, 104, 120, 0.26)' },
  { inner: '#FDF3F5', mid: '#F6CCD7', outer: '#E8A8BA', edge: 'rgba(200, 162, 106, 0.2)' },
];

function createPetalSprite(tone: (typeof PETAL_TONES)[number]): HTMLCanvasElement {
  const size = 44;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const cx = size / 2;
  const cy = size / 2;

  ctx.save();
  ctx.translate(cx, cy);

  // Organic curved rose petal silhouette with soft cleft tip
  ctx.beginPath();
  ctx.moveTo(0, 13);
  ctx.bezierCurveTo(-11, 10, -14, -4, -7, -11);
  ctx.bezierCurveTo(-3.5, -14, -1, -12, 0, -10);
  ctx.bezierCurveTo(1, -12, 3.5, -14, 7, -11);
  ctx.bezierCurveTo(14, -4, 11, 10, 0, 13);
  ctx.closePath();

  const grad = ctx.createRadialGradient(-2, -4, 1, 0, 2, 16);
  grad.addColorStop(0, tone.inner);
  grad.addColorStop(0.55, tone.mid);
  grad.addColorStop(1, tone.outer);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = 0.7;
  ctx.strokeStyle = tone.edge;
  ctx.stroke();

  // Whisper-thin silk fold highlight
  ctx.beginPath();
  ctx.moveTo(0, 9);
  ctx.quadraticCurveTo(-2.5, 0, -1, -7);
  ctx.strokeStyle = 'rgba(255, 253, 251, 0.42)';
  ctx.lineWidth = 0.75;
  ctx.stroke();

  ctx.restore();
  return canvas;
}

export function RosePetalsLayer({
  density = 'whisper',
  reducedMotion,
}: RosePetalsLayerProps) {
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
    const count =
      density === 'soft'
        ? isMobile
          ? 24
          : 36
        : isMobile
          ? 20
          : 30;

    const sprites = PETAL_TONES.map(createPetalSprite);

    const createPetal = (randomY: boolean): Petal => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -28 - Math.random() * 60,
      vx: -0.06 + Math.random() * 0.16,
      vy: 0.28 + Math.random() * 0.34,
      size: isMobile ? 13 + Math.random() * 9 : 15 + Math.random() * 11,
      alpha: 0.36 + Math.random() * 0.32,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.012,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.014 + Math.random() * 0.014,
      swayAmp: 0.25 + Math.random() * 0.35,
      flipPhase: Math.random() * Math.PI * 2,
      flipSpeed: 0.016 + Math.random() * 0.016,
      spriteIndex: Math.floor(Math.random() * sprites.length),
    });

    const petals: Petal[] = Array.from({ length: count }, () => createPetal(true));

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < Math.min(8, petals.length); i++) {
        const p = petals[i];
        ctx.save();
        ctx.globalAlpha = 0.24;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.drawImage(sprites[p.spriteIndex], -p.size / 2, -p.size / 2, p.size, p.size);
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

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.swayPhase += p.swaySpeed * dt;
        p.flipPhase += p.flipSpeed * dt;
        p.rotation += p.rotSpeed * dt;

        p.x += (p.vx + Math.sin(p.swayPhase) * p.swayAmp) * dt;
        p.y += p.vy * dt;

        if (p.y > height + 30) {
          petals[i] = createPetal(false);
          continue;
        }
        if (p.x < -30) p.x = width + 24;
        if (p.x > width + 30) p.x = -24;

        const flutterScale = 0.52 + 0.48 * Math.abs(Math.cos(p.flipPhase));

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, flutterScale);
        ctx.drawImage(sprites[p.spriteIndex], -p.size / 2, -p.size / 2, p.size, p.size);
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
  }, [density, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[35]"
    />
  );
}
