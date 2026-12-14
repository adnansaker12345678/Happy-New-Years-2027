import { useState, useCallback } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { FireworksCanvas } from '../FireworksCanvas';
import { PrimaryButton } from '../PrimaryButton';
import type { SurpriseContent } from '../../data/surpriseContent';

interface RevealSceneProps {
  content: SurpriseContent['reveal'];
  onContinue: () => void;
  reducedMotion: boolean;
}

interface NightStar {
  id: string;
  left: string;
  top: string;
  size: number;
  opacity: number;
  twinkle?: boolean;
  delay?: string;
}

const NIGHT_STARS: NightStar[] = [
  { id: 'ns-1', left: '7%', top: '14%', size: 1.5, opacity: 0.45, twinkle: true, delay: '0.3s' },
  { id: 'ns-2', left: '12%', top: '10%', size: 1, opacity: 0.26 },
  { id: 'ns-3', left: '19%', top: '26%', size: 2, opacity: 0.5, twinkle: true, delay: '1.4s' },
  { id: 'ns-4', left: '25%', top: '8%', size: 1.2, opacity: 0.3 },
  { id: 'ns-5', left: '38%', top: '16%', size: 1.5, opacity: 0.36 },
  { id: 'ns-6', left: '59%', top: '9%', size: 1.8, opacity: 0.46, twinkle: true, delay: '2.1s' },
  { id: 'ns-7', left: '64%', top: '14%', size: 1, opacity: 0.24 },
  { id: 'ns-8', left: '79%', top: '21%', size: 2, opacity: 0.52, twinkle: true, delay: '0.9s' },
  { id: 'ns-9', left: '87%', top: '11%', size: 1.5, opacity: 0.35 },
  { id: 'ns-10', left: '92%', top: '30%', size: 1.5, opacity: 0.38 },
  { id: 'ns-11', left: '9%', top: '46%', size: 1.2, opacity: 0.28 },
  { id: 'ns-12', left: '17%', top: '65%', size: 1.5, opacity: 0.28, twinkle: true, delay: '2.8s' },
  { id: 'ns-13', left: '86%', top: '49%', size: 1.5, opacity: 0.32 },
  { id: 'ns-14', left: '89%', top: '69%', size: 1.2, opacity: 0.25 },
  { id: 'ns-15', left: '29%', top: '76%', size: 1.8, opacity: 0.34, twinkle: true, delay: '1.7s' },
  { id: 'ns-16', left: '71%', top: '79%', size: 1.8, opacity: 0.34, twinkle: true, delay: '3.2s' },
];

export function RevealScene({ content, onContinue, reducedMotion }: RevealSceneProps) {
  const [tapCount, setTapCount] = useState(0);

  const handleManualBurst = useCallback(() => {
    setTapCount((c) => c + 1);
  }, []);

  return (
    <section
      aria-label="New Year 2027 Reveal"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-between overflow-hidden bg-[#1D0F16] px-7 pt-24 pb-16 text-center text-[#FBF7F4] sm:px-10"
    >
      {/* Dreamy velvet rose-plum twilight gradient with warm blush horizon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 88%, rgba(201, 132, 145, 0.28) 0%, rgba(56, 26, 41, 0.62) 48%, #1A0D13 100%)',
        }}
      />

      {/* Lightweight subtle golden starfield preserving the exact Midnight Burgundy background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
        {NIGHT_STARS.map((star) => (
          <span
            key={star.id}
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              animationDelay: star.delay,
            }}
            className={`absolute rounded-full bg-[#F3DEC0] ${
              !reducedMotion && star.twinkle ? 'animate-twinkle' : ''
            }`}
          />
        ))}
      </div>

      <FireworksCanvas
        reducedMotion={reducedMotion}
        onManualBurst={handleManualBurst}
      />

      {/* Top breathing spacer */}
      <div className="relative z-10 pt-2">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="text-xs font-medium tracking-[0.22em] text-[#E6CFA8] uppercase"
        >
          {content.eyebrow}
        </motion.p>
      </div>

      {/* Central Typographic Moment */}
      <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-64 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#B56878]/14 blur-[90px]"
        />

        {/* Year transition display */}
        <div className="mb-3 flex items-center justify-center gap-3 font-editorial text-lg text-[#E6CFA8]/80 sm:text-xl">
          <motion.span
            initial={reducedMotion ? { opacity: 0.45 } : { opacity: 0.9, y: 0 }}
            animate={{ opacity: 0.4, y: reducedMotion ? 0 : -2 }}
            transition={{ duration: 0.8, delay: 0.25 }}
            className="line-through decoration-[#E6CFA8]/45"
          >
            {content.previousYear}
          </motion.span>
          <span aria-hidden="true" className="text-[#C8A26A]">
            —
          </span>
          <motion.span
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="italic text-[#F3DEC0]"
          >
            {content.newYear}
          </motion.span>
        </div>

        <motion.h1
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="font-editorial relative text-balance text-[clamp(2.55rem,7.8vw,4.75rem)] leading-[1.06] font-medium tracking-tight text-[#FBF7F4]"
        >
          Happy New Year,{' '}
          <span className="block bg-gradient-to-r from-[#FADCE3] via-[#F4DEC0] to-[#F4C4CF] bg-clip-text pr-1 italic text-transparent sm:inline">
            Ramuu!
          </span>
        </motion.h1>

        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="mt-5 flex items-center gap-4"
        >
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#C8A26A]/65" aria-hidden="true" />
          <p className="font-editorial text-3xl font-normal tracking-[0.26em] text-[#F3DEC0] drop-shadow-[0_0_16px_rgba(230,207,168,0.22)] sm:text-4xl">
            {content.newYear}
          </p>
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#C8A26A]/65" aria-hidden="true" />
        </motion.div>

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.54 }}
          className="my-6 flex items-center gap-2"
          aria-hidden="true"
        >
          <span className="h-1 w-1 rotate-45 bg-[#E6CFA8]/65" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: reducedMotion ? 0 : 0.65 }}
          className="max-w-md text-balance text-sm leading-relaxed text-[#E7D4DA] sm:text-base"
        >
          {content.subline}
        </motion.p>
      </div>

      {/* Bottom Ergonomic Thumb CTA + Quiet Tap Hint */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.62 }}
        className="relative z-10 flex flex-col items-center gap-4 pb-[env(safe-area-inset-bottom)]"
      >
        <p className="text-xs tracking-wide text-[#E7D4DA]/65">
          {tapCount > 0 ? 'Make a wish for 2027, Ramuu' : content.tapHint}
        </p>
        <PrimaryButton onClick={onContinue} variant="ivory">
          <span>{content.cta}</span>
          <ArrowRight
            className="h-4 w-4 text-[#8C4757] transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </PrimaryButton>
      </motion.div>
    </section>
  );
}
