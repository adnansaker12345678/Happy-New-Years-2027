import { useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, Gift, ArrowRight } from 'lucide-react';
import { ParticleCanvas } from '../ParticleCanvas';
import { RosePetalsLayer } from '../RosePetalsLayer';
import { MakeAWishStar } from '../MakeAWishStar';
import { PrimaryButton } from '../PrimaryButton';
import { soundEffects } from '../../utils/soundEffects';
import type { SurpriseContent } from '../../data/surpriseContent';

interface FinalSceneProps {
  content: SurpriseContent['final'];
  onReplay: () => void;
  reducedMotion: boolean;
}

const CELEBRATION_SPARKS = [
  { x: -110, y: -42, size: 7, color: '#C8A26A', delay: 0 },
  { x: 112, y: -38, size: 6, color: '#D898A8', delay: 0.04 },
  { x: -78, y: -74, size: 5, color: '#E6CFA8', delay: 0.06 },
  { x: 82, y: -70, size: 6, color: '#C8A26A', delay: 0.03 },
  { x: -135, y: 12, size: 5, color: '#B56878', delay: 0.07 },
  { x: 136, y: 16, size: 5.5, color: '#C8A26A', delay: 0.05 },
  { x: -46, y: -88, size: 6, color: '#D898A8', delay: 0.08 },
  { x: 48, y: -84, size: 5, color: '#E6CFA8', delay: 0.02 },
  { x: -92, y: 42, size: 4.5, color: '#C8A26A', delay: 0.09 },
  { x: 96, y: 40, size: 5, color: '#D898A8', delay: 0.06 },
];

const WISH_HIGHLIGHTS: Record<string, string> = {
  'mishti hashi': 'font-cute-script text-[0.9em] text-[#A83B58]',
  'prarthona ar shopner': 'font-cute-script text-[0.9em] text-[#9A6B2F]',
  'shobshomoy tumi': 'font-cute-script text-[0.9em] text-[#A83B58]',
  '2027-e': 'font-cute-script text-[0.92em] text-[#9A6B2F]',
  'shob icche': 'font-cute-script text-[0.9em] text-[#A83B58]',
  'tomar pashe achi': 'font-cute-script text-[0.9em] text-[#8C4757]',
  special: 'font-cute-script text-[0.92em] text-[#9A6B2F]',
  'Amar Ramuu': 'font-cute-script text-[0.94em] text-[#9E3B55]',
  Ramuu: 'font-cute-script text-[0.92em] text-[#8C4757]',
};

const WISH_REGEX =
  /(mishti hashi|prarthona ar shopner|shobshomoy tumi|2027-e|shob icche|tomar pashe achi|special|Amar Ramuu|Ramuu)/g;

function renderColoredWish(text: string): ReactNode {
  return text.split(WISH_REGEX).map((part, idx) => {
    const cls = WISH_HIGHLIGHTS[part];
    if (cls) {
      return (
        <span key={idx} className={cls}>
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function CuteWishBadge({ index }: { index: number }) {
  if (index === 0) {
    // Cute Blush Blossom
    return (
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="18" cy="18" r="16" fill="#FBE9EE" />
        <path
          d="M18 7.5C20.4 7.5 22 10 21.4 13C24 11.4 26.8 12.6 26.6 15.2C26.4 17.6 24 18.8 21.8 18.8C24.2 20.2 24.8 23.2 22.8 24.8C20.8 26.4 18.8 24.6 18 22.4C17.2 24.6 15.2 26.4 13.2 24.8C11.2 23.2 11.8 20.2 14.2 18.8C12 18.8 9.6 17.6 9.4 15.2C9.2 12.6 12 11.4 14.6 13C14 10 15.6 7.5 18 7.5Z"
          fill="#F2A9BA"
          stroke="#C2647B"
          strokeWidth="1"
        />
        <circle cx="18" cy="17.5" r="2.6" fill="#E6BE7A" />
      </svg>
    );
  }

  if (index === 1) {
    // Cute Plump Tulip-Rose Blossom with Soft Leaves (matches Badge 1 style)
    return (
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="18" cy="18" r="16" fill="#FBE9EE" />
        {/* Two cute rounded leaves */}
        <path
          d="M18 25.5C14.2 25.5 11.4 23 11.6 20.2C14.4 20.2 17 22.4 18 25.5Z"
          fill="#E8D39E"
          stroke="#B58E49"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <path
          d="M18 25.5C21.8 25.5 24.6 23 24.4 20.2C21.6 20.2 19 22.4 18 25.5Z"
          fill="#E8D39E"
          stroke="#B58E49"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        {/* Stem */}
        <path
          d="M18 20.5V27"
          stroke="#B58E49"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Plump layered blossom */}
        <path
          d="M18 21.5C13.6 21.5 11.2 18 11.5 13.6C11.7 11 13.6 10.2 15.2 12.2C16 10 17 8.8 18 8.8C19 8.8 20 10 20.8 12.2C22.4 10.2 24.3 11 24.5 13.6C24.8 18 22.4 21.5 18 21.5Z"
          fill="#F2A9BA"
          stroke="#C2647B"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="15.5" r="2.2" fill="#E6BE7A" />
      </svg>
    );
  }

  if (index === 2) {
    // Cute Twin Mini Blossoms & Ribbon Bow (matches Badge 1 style)
    return (
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="18" cy="18" r="16" fill="#FBE9EE" />
        {/* Soft golden-cream keepsake bow at bottom */}
        <path
          d="M18 23.2C15.8 21.5 13.2 21.6 12.6 23.4C12.1 24.8 14.4 26 18 24.4C21.6 26 23.9 24.8 23.4 23.4C22.8 21.6 20.2 21.5 18 23.2Z"
          fill="#E6BE7A"
          stroke="#B58E49"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        {/* Main cute 5-petal flower */}
        <path
          d="M15.5 9.2C17.3 9.2 18.4 11 18 13.2C19.9 12 22 12.9 21.8 14.8C21.7 16.6 19.9 17.4 18.3 17.4C20 18.5 20.5 20.6 19 21.8C17.5 23 16 21.7 15.5 20.1C15 21.7 13.5 23 12 21.8C10.5 20.6 11 18.5 12.7 17.4C11.1 17.4 9.3 16.6 9.2 14.8C9 12.9 11.1 12 13 13.2C12.6 11 13.7 9.2 15.5 9.2Z"
          fill="#F2A9BA"
          stroke="#C2647B"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <circle cx="15.5" cy="16.4" r="1.9" fill="#E6BE7A" />
        {/* Cute companion mini blossom */}
        <path
          d="M23.8 11.2C25 11.2 25.8 12.4 25.5 13.8C26.8 13 28.2 13.6 28 14.9C27.9 16.1 26.7 16.6 25.6 16.6C26.8 17.4 27.1 18.8 26.1 19.6C25.1 20.4 24.1 19.5 23.8 18.4C23.5 19.5 22.5 20.4 21.5 19.6C20.5 18.8 20.8 17.4 22 16.6C20.9 16.6 19.7 16.1 19.6 14.9C19.4 13.6 20.8 13 22.1 13.8C21.8 12.4 22.6 11.2 23.8 11.2Z"
          fill="#F7C4D0"
          stroke="#C2647B"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <circle cx="23.8" cy="15.9" r="1.3" fill="#E6BE7A" />
      </svg>
    );
  }

  // Cute Plump Heart Crowned with Mini Sakura Blossom (matches Badge 1 style)
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="16" fill="#FBE9EE" />
      <path
        d="M18 27C18 27 9.6 21.7 9.6 15.6C9.6 12.6 11.9 10.5 14.5 10.5C16.2 10.5 17.4 11.4 18 12.7C18.6 11.4 19.8 10.5 21.5 10.5C24.1 10.5 26.4 12.6 26.4 15.6C26.4 21.7 18 27 18 27Z"
        fill="#F2A9BA"
        stroke="#C2647B"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M12.8 13.8C13.5 13 14.4 12.8 15.2 13.2"
        stroke="#FFFDFB"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
      {/* Cute mini flower tucked on the heart */}
      <circle cx="23.6" cy="12.2" r="2.2" fill="#F9DCE3" stroke="#C2647B" strokeWidth="0.85" />
      <circle cx="23.6" cy="12.2" r="0.95" fill="#E6BE7A" />
    </svg>
  );
}

export function FinalScene({ content, onReplay, reducedMotion }: FinalSceneProps) {
  const [wishIndex, setWishIndex] = useState<number>(-1);
  const [burstKey, setBurstKey] = useState(0);

  const handleNextWish = () => {
    const nextIndex = (wishIndex + 1) % content.wishes.length;
    setWishIndex(nextIndex);
    setBurstKey((prev) => prev + 1);

    if (nextIndex === content.wishes.length - 1) {
      soundEffects.playCelebrationChord();
    } else {
      soundEffects.playButtonAdvance();
    }
  };

  const activeWish = wishIndex >= 0 ? content.wishes[wishIndex] : null;
  const isFinalWish = wishIndex === content.wishes.length - 1;

  return (
    <section
      aria-label="Celebration Finale"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#FCF8F6] px-7 pt-24 pb-16 text-center sm:px-10"
    >
      {/* Dawn Blush & Champagne Silk gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(246, 223, 229, 0.92) 0%, rgba(250, 236, 239, 0.76) 46%, #FCF8F6 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F2C9D4]/30 blur-[115px] sm:h-[540px] sm:w-[540px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E6CFA8]/24 blur-[100px] sm:h-[440px] sm:w-[440px]"
      />

      <ParticleCanvas variant="celebration" reducedMotion={reducedMotion} />
      <RosePetalsLayer density="soft" reducedMotion={reducedMotion} />

      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-auto flex max-w-2xl flex-col items-center"
      >
        {/* Minimalist Champagne Crest */}
        <div className="mb-7 flex items-center gap-3.5" aria-hidden="true">
          <span className="h-px w-10 bg-[#C8A26A]/65" />
          <span className="h-1 w-1 rotate-45 bg-[#C8A26A]/85" />
          <span className="font-editorial text-sm italic tracking-[0.22em] text-[#8C4757]">
            MMXXVII
          </span>
          <span className="h-1 w-1 rotate-45 bg-[#C8A26A]/85" />
          <span className="h-px w-10 bg-[#C8A26A]/65" />
        </div>

        <motion.p
          initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-5 text-xs font-medium tracking-[0.22em] text-[#8C4757] uppercase"
        >
          {content.eyebrow}
        </motion.p>

        <h1 className="font-editorial text-balance text-[clamp(2.25rem,6.5vw,4.15rem)] leading-[1.12] font-normal tracking-tight text-[#2D1820]">
          <motion.span
            initial={{ opacity: 0, y: reducedMotion ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="block"
          >
            {content.headline}
          </motion.span>
          <motion.span
            initial={{ opacity: 0, y: reducedMotion ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="mt-2 block bg-gradient-to-r from-[#8C4757] via-[#B56878] to-[#9E733B] bg-clip-text pr-1 italic text-transparent"
          >
            {content.emphasis}
          </motion.span>
        </h1>

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.65, delay: 0.48 }}
          className="my-7 flex items-center gap-3"
          aria-hidden="true"
        >
          <span className="h-px w-8 bg-[#C8A26A]/55" />
          <span className="h-1.5 w-1.5 rotate-45 bg-[#C8A26A]/80" />
          <span className="h-px w-8 bg-[#C8A26A]/55" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.56 }}
          className="max-w-lg text-balance text-sm leading-relaxed text-[#6E4E59] sm:text-base"
        >
          {content.subline}
        </motion.p>

        {/* Interactive Banglish 2027 Surprise CTA & Wish Reveal */}
        <motion.div
          initial={{ opacity: 0, y: reducedMotion ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.66 }}
          className="relative mt-8 flex w-full max-w-md flex-col items-center"
        >
          {/* Celebration Burst Sparkles on Each Tap */}
          {burstKey > 0 && !reducedMotion && (
            <div
              key={burstKey}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
            >
              {CELEBRATION_SPARKS.map((spark, idx) => (
                <motion.span
                  key={idx}
                  initial={{ x: 0, y: 0, scale: 0.3, opacity: 1 }}
                  animate={{
                    x: spark.x,
                    y: spark.y,
                    scale: [0.4, 1.25, 0],
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration: 0.72,
                    delay: spark.delay,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  style={{
                    width: spark.size,
                    height: spark.size,
                    backgroundColor: spark.color,
                    boxShadow: `0 0 10px ${spark.color}`,
                  }}
                  className="absolute rounded-full"
                />
              ))}
            </div>
          )}

          <AnimatePresence mode="wait">
            {!activeWish ? (
              <motion.button
                key="wish-cta-button"
                type="button"
                onClick={handleNextWish}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
                className="group relative inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-3 overflow-hidden rounded-full bg-gradient-to-r from-[#8C4757] via-[#9D4E61] to-[#8C4757] px-7 py-3.5 text-sm font-medium tracking-wide text-[#FBF7F4] shadow-[0_14px_34px_rgba(140,71,87,0.28)] ring-1 ring-[#E6CFA8]/45 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(140,71,87,0.34)] active:translate-y-0 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A26A] focus-visible:ring-offset-2"
              >
                {/* Silk sheen sweep on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                />

                <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-[#FBF7F4]/15 ring-1 ring-[#E6CFA8]/45">
                  <Gift className="h-3.5 w-3.5 text-[#E6CFA8]" aria-hidden="true" />
                </span>
                <span className="relative">{content.wishPrompt}</span>
                <ArrowRight
                  className="relative h-4 w-4 text-[#E6CFA8] transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </motion.button>
            ) : (
              <motion.div
                key="wish-reveal-card"
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="relative w-full rounded-2xl border border-[#C8A26A]/45 bg-[#FFFDFB]/95 px-6 py-5 shadow-[0_18px_44px_rgba(140,71,87,0.1)]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[6px] rounded-[11px] border border-[#C8A26A]/18"
                />
                <AnimatePresence mode="wait">
                  <motion.div
                    key={wishIndex}
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                    className="flex flex-col items-center gap-2.5"
                  >
                    <motion.div
                      initial={reducedMotion ? { scale: 1 } : { scale: 0.75, rotate: -6 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <CuteWishBadge index={wishIndex} />
                    </motion.div>

                    <p className="font-cute-hand text-[1.45rem] leading-[1.45] font-semibold text-[#462632] sm:text-[1.62rem]">
                      {renderColoredWish(activeWish)}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#E6CFA8]/40 pt-3.5">
                  <div
                    className="flex items-center gap-1.5"
                    aria-label={`Wish ${wishIndex + 1} of ${content.wishes.length}`}
                  >
                    {content.wishes.map((_, idx) => (
                      <span
                        key={idx}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === wishIndex
                            ? 'w-5 bg-[#8C4757]'
                            : idx < wishIndex
                              ? 'w-1.5 bg-[#C8A26A]'
                              : 'w-1.5 bg-[#E6CFA8]/70'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleNextWish}
                    className="group inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full bg-[#8C4757] px-4 py-2 text-xs font-medium tracking-wide text-[#FBF7F4] shadow-sm transition-all duration-200 hover:bg-[#7A3B4A] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A26A]"
                  >
                    <span>{isFinalWish ? 'Abar dekho' : 'Porerta dekho'}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-[#E6CFA8] transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: reducedMotion ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.72 }}
          className="mt-7 flex w-full justify-center"
        >
          <MakeAWishStar reducedMotion={reducedMotion} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: reducedMotion ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.78 }}
          className="mt-7 pb-[env(safe-area-inset-bottom)]"
        >
          <PrimaryButton onClick={onReplay} variant="gold-outline">
            <RotateCcw
              className="h-4 w-4 text-[#8C4757] transition-transform duration-300 group-hover:-rotate-45"
              aria-hidden="true"
            />
            <span>{content.cta}</span>
          </PrimaryButton>
        </motion.div>
      </motion.div>
    </section>
  );
}
