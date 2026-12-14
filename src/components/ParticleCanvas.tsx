import { useEffect, useRef } from 'react';

interface ParticleCanvasProps {
  variant: 'welcome' | 'celebration';
  reducedMotion: boolean;
}

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
  speed: number;
  colorIndex: number;
  isRibbon: boolean;
  rotation: number;
  rotSpeed: number;
}

const WELCOME_COLORS = [
  '200, 162, 106', // Champagne Gold
  '198, 128, 144', // Dusty Rose
  '232, 180, 190', // Blush Rose
  '255, 248, 240', // Warm Ivory Light
];

const CELEBRATION_COLORS = [
  '200, 162, 106', // Champagne Gold
  '216, 152, 168', // Silk Rose
  '242, 211, 166', // Light Gold
  '181, 104, 120', // Dusty Rose
];

function createGlowSprite(rgb: string): HTMLCanvasElement {
  const size = 48;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const sCtx = sprite.getContext('2d');
  if (sCtx) {
    const half = size / 2;
    const grad = sCtx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, `rgba(${rgb}, 1)`);
    grad.addColorStop(0.35, `rgba(${rgb}, 0.45)`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, size, size);
  }
  return sprite;
}

export function ParticleCanvas({ variant, reducedMotion }: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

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
      variant === 'welcome'
        ? isMobile
          ? 28
          : 48
        : isMobile
          ? 34
          : 58;

    const palette = variant === 'welcome' ? WELCOME_COLORS : CELEBRATION_COLORS;
    const sprites = palette.map(createGlowSprite);

    const motes: Mote[] = Array.from({ length: count }, (_, idx) => {
      const isRibbon = variant === 'celebration' && idx % 4 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * (variant === 'celebration' ? 0.32 : 0.18),
        vy:
          variant === 'celebration'
            ? -(0.22 + Math.random() * 0.45)
            : -(0.08 + Math.random() * 0.22),
        radius: isRibbon ? 3.5 + Math.random() * 3 : 1.4 + Math.random() * 2.8,
        alpha: 0.25 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        speed: 0.012 + Math.random() * 0.02,
        colorIndex: idx % palette.length,
        isRibbon,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.025,
      };
    });

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const m of motes) {
        const size = m.radius * 8;
        ctx.globalAlpha = m.alpha;
        ctx.drawImage(sprites[m.colorIndex], m.x - size / 2, m.y - size / 2, size, size);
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
      return () => {
        window.removeEventListener('resize', handleReducedResize);
      };
    }

    let rafId = 0;
    let lastTime = performance.now();

    const handlePointerMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);

    const tick = (now: number) => {
      const elapsed = now - lastTime;
      lastTime = now;
      const dt = Math.min(2.5, Math.max(0.25, elapsed / 16.6667));

      ctx.clearRect(0, 0, width, height);

      for (const m of motes) {
        m.phase += m.speed * dt;
        m.x += (m.vx + Math.sin(m.phase) * 0.18) * dt;
        m.y += m.vy * dt;

        if (pointerRef.current.active) {
          const dx = m.x - pointerRef.current.x;
          const dy = m.y - pointerRef.current.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 12000 && distSq > 4) {
            const force = (1 - distSq / 12000) * 0.35 * dt;
            const invDist = 1 / Math.sqrt(distSq);
            m.x += dx * invDist * force;
            m.y += dy * invDist * force;
          }
        }

        if (m.y < -20) {
          m.y = height + 20;
          m.x = Math.random() * width;
        }
        if (m.x < -20) m.x = width + 20;
        if (m.x > width + 20) m.x = -20;

        const twinkle = 0.55 + 0.45 * Math.sin(m.phase * 1.4);
        const currentAlpha = m.alpha * twinkle;

        if (m.isRibbon) {
          m.rotation += m.rotSpeed * dt;
          ctx.save();
          ctx.globalAlpha = currentAlpha * 0.72;
          ctx.translate(m.x, m.y);
          ctx.rotate(m.rotation);
          ctx.fillStyle = `rgb(${palette[m.colorIndex]})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, m.radius * 1.35, m.radius * 0.45, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          const size = m.radius * 8.4;
          ctx.globalAlpha = currentAlpha;
          ctx.drawImage(sprites[m.colorIndex], m.x - size / 2, m.y - size / 2, size, size);
        }
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [variant, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2]"
    />
  );
}
