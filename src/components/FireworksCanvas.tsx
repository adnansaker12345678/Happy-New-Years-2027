import { useEffect, useRef } from 'react';
import { soundEffects } from '../utils/soundEffects';

interface FireworksCanvasProps {
  reducedMotion: boolean;
  onManualBurst?: () => void;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  radius: number;
  colorIndex: number;
  prevX: number;
  prevY: number;
  twinkle?: boolean;
  phase?: number;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  colorIndex: number;
  prevX: number;
  prevY: number;
}

interface ShockRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

const PALETTE = [
  '246, 200, 212', // Blush Rose
  '229, 152, 170', // Dusty Pink
  '216, 176, 114', // Champagne Gold
  '249, 231, 202', // Warm Ivory Gold
  '255, 224, 232', // Soft Petal Pink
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
    grad.addColorStop(0.28, `rgba(${rgb}, 0.65)`);
    grad.addColorStop(0.65, `rgba(${rgb}, 0.16)`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, size, size);
  }
  return sprite;
}

export function FireworksCanvas({ reducedMotion, onManualBurst }: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onManualBurstRef = useRef(onManualBurst);
  onManualBurstRef.current = onManualBurst;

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

    // Pre-bake offscreen glow sprites once (eliminates per-frame GC allocation for 90fps+)
    const sprites = PALETTE.map(createGlowSprite);

    if (reducedMotion) {
      const renderReduced = () => {
        ctx.clearRect(0, 0, width, height);
        const stars = 42;
        for (let i = 0; i < stars; i++) {
          const sx = ((i * 193) % 100) * (width / 100);
          const sy = ((i * 137) % 78) * (height / 100);
          const size = ((i % 3) + 1.5) * 12;
          ctx.globalAlpha = 0.78;
          ctx.drawImage(sprites[i % sprites.length], sx - size / 2, sy - size / 2, size, size);
        }
        ctx.globalAlpha = 1;
      };
      renderReduced();
      const onResize = () => {
        resize();
        renderReduced();
      };
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    }

    const sparks: Spark[] = [];
    const rockets: Rocket[] = [];
    const rings: ShockRing[] = [];
    const isMobile = width < 640;
    const maxSparks = isMobile ? 125 : 210;

    const getPanForX = (x: number) => ((x / Math.max(1, width)) * 2 - 1) * 0.75;

    const createBurst = (bx: number, by: number, forcedColorIdx?: number, isManual = false) => {
      const count = isManual ? (isMobile ? 32 : 52) : isMobile ? 28 : 48;
      const baseIdx = forcedColorIdx ?? Math.floor(Math.random() * PALETTE.length);
      const goldIdx = 3; // Warm Ivory Gold

      rings.push({
        x: bx,
        y: by,
        radius: 4,
        maxRadius: isManual ? (isMobile ? 76 : 106) : isMobile ? 64 : 92,
        alpha: isManual ? 0.52 : 0.45,
        color: PALETTE[baseIdx],
      });

      // Outer petal & gold burst
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = (isMobile ? 2.0 : 2.6) + Math.random() * (isMobile ? 2.8 : 3.6);
        const colorIndex = i % 3 === 0 ? goldIdx : baseIdx;
        sparks.push({
          x: bx,
          y: by,
          prevX: bx,
          prevY: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.008,
          radius: 1.5 + Math.random() * 1.6,
          colorIndex,
          twinkle: isManual && i % 3 === 0,
          phase: Math.random() * Math.PI * 2,
        });
      }

      // Inner champagne-gold blossom
      const innerCount = isManual ? (isMobile ? 12 : 18) : isMobile ? 10 : 14;
      for (let i = 0; i < innerCount; i++) {
        const angle = (Math.PI * 2 * i) / innerCount + Math.random() * 0.2;
        const speed = (isManual ? 0.7 : 0.9) + Math.random() * (isManual ? 1.6 : 1.3);
        sparks.push({
          x: bx,
          y: by,
          prevX: bx,
          prevY: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 0.95,
          decay: 0.014 + Math.random() * 0.007,
          radius: 1.1 + Math.random() * 1.0,
          colorIndex: goldIdx,
          twinkle: isManual,
          phase: Math.random() * Math.PI * 2,
        });
      }

      if (sparks.length > maxSparks) {
        sparks.splice(0, sparks.length - maxSparks);
      }
    };

    const launchRocket = (targetX?: number, targetY?: number, forcedColorIdx?: number) => {
      const rx = targetX ?? width * (0.18 + Math.random() * 0.64);
      const ty = targetY ?? height * (0.15 + Math.random() * 0.3);
      const startX = rx + (Math.random() - 0.5) * 50;
      const startY = height + 10;
      const dx = rx - startX;
      const dy = ty - startY;
      const steps = 42;

      rockets.push({
        x: startX,
        y: startY,
        prevX: startX,
        prevY: startY,
        vx: dx / steps,
        vy: dy / steps,
        targetY: ty,
        colorIndex: forcedColorIdx ?? Math.floor(Math.random() * PALETTE.length),
      });
      soundEffects.playFireworkLaunch(true, getPanForX(rx));
    };

    // Clean, graceful opening rocket sequence (no multi-burst collision glitch)
    const initialTimers: number[] = [];
    initialTimers.push(
      window.setTimeout(() => {
        launchRocket(width * 0.34, height * 0.24, 0);
      }, 120),
      window.setTimeout(() => {
        launchRocket(width * 0.68, height * 0.2, 2);
      }, 1050)
    );

    const handleCanvasClick = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, input, textarea')) return;
      createBurst(e.clientX, e.clientY, undefined, true);
      soundEffects.playFireworkBurst(false, getPanForX(e.clientX));
      onManualBurstRef.current?.();
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', handleCanvasClick);

    let lastTime = performance.now();
    let lastAutoLaunch = lastTime + 500; // Wait cleanly after opening pair before auto cadence
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - lastTime;
      lastTime = now;
      // Normalize physics delta to 60Hz baseline so 90Hz/120Hz displays run at accurate silky speed
      const dt = Math.min(2.5, Math.max(0.25, elapsed / 16.6667));

      // Gentle fade pass for silky trails
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(0.4, 0.18 * dt)})`;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      if (now - lastAutoLaunch > (isMobile ? 1950 : 1650)) {
        launchRocket();
        lastAutoLaunch = now;
      }

      // Rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.prevX = r.x;
        r.prevY = r.y;
        r.x += r.vx * dt;
        r.y += r.vy * dt;

        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = `rgba(${PALETTE[r.colorIndex]}, 0.65)`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(r.prevX, r.prevY);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        ctx.drawImage(sprites[3], r.x - 8, r.y - 8, 16, 16);

        if (r.y <= r.targetY) {
          createBurst(r.x, r.y, r.colorIndex);
          soundEffects.playFireworkBurst(true, getPanForX(r.x));
          rockets.splice(i, 1);
        }
      }

      // Shockwave rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        ring.radius += (ring.maxRadius - ring.radius) * Math.min(0.4, 0.08 * dt);
        ring.alpha -= 0.016 * dt;
        if (ring.alpha <= 0.01) {
          rings.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = ring.alpha * 0.45;
        ctx.strokeStyle = `rgb(${ring.color})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Sparks (zero gradient allocation per frame)
      const drag = Math.pow(0.968, dt);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.prevX = s.x;
        s.prevY = s.y;
        s.vx *= drag;
        s.vy *= drag;
        s.vy += 0.032 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.alpha -= s.decay * dt;

        if (s.alpha <= 0.015) {
          sparks.splice(i, 1);
          continue;
        }

        const shimmer = s.twinkle
          ? 0.45 + 0.55 * Math.abs(Math.sin((s.phase ?? 0) + now * 0.012))
          : 1;
        const renderAlpha = s.alpha * shimmer;

        ctx.globalAlpha = renderAlpha * 0.55;
        ctx.strokeStyle = `rgb(${PALETTE[s.colorIndex]})`;
        ctx.lineWidth = s.radius * 0.9;
        ctx.beginPath();
        ctx.moveTo(s.prevX, s.prevY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        const glowSize = s.radius * (s.twinkle ? 8.2 : 7.2);
        ctx.globalAlpha = renderAlpha;
        ctx.drawImage(
          sprites[s.colorIndex],
          s.x - glowSize / 2,
          s.y - glowSize / 2,
          glowSize,
          glowSize
        );
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      initialTimers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', handleCanvasClick);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5]"
    />
  );
}
