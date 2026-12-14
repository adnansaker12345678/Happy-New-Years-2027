import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { soundEffects } from '../utils/soundEffects';

interface MakeAWishStarProps {
  reducedMotion: boolean;
}

const STAR_SPARKLES = [
  { x: -58, y: -22, size: 9, delay: 0, color: '#C8A26A' },
  { x: 60, y: -20, size: 8, delay: 0.05, color: '#D8889D' },
  { x: -38, y: -46, size: 7.5, delay: 0.08, color: '#E6CFA8' },
  { x: 40, y: -44, size: 9, delay: 0.03, color: '#C8A26A' },
  { x: -70, y: 8, size: 7, delay: 0.1, color: '#E59FB2' },
  { x: 72, y: 10, size: 7.5, delay: 0.07, color: '#E6CFA8' },
  { x: -16, y: -56, size: 7, delay: 0.12, color: '#D8889D' },
  { x: 18, y: -54, size: 8, delay: 0.04, color: '#C8A26A' },
];

export function MakeAWishStar({ reducedMotion }: MakeAWishStarProps) {
  const [hasWished, setHasWished] = useState(false);
  const [wishCount, setWishCount] = useState(0);

  const handleTapStar = () => {
    soundEffects.playWishStarChime();
    setHasWished(true);
    setWishCount((prev) => prev + 1);
  };

  return (
    <div className="relative flex w-full max-w-lg flex-col items-center">
      {/* Editorial Hairline & Free-Floating Celestial Star (No circular widget box) */}
      <div className="relative flex items-center justify-center gap-4">
        <span
          aria-hidden="true"
          className="h-px w-12 bg-gradient-to-r from-transparent to-[#C8A26A]/55 sm:w-16"
        />

        <div className="relative flex items-center justify-center">
          {/* Soft Ambient Glow Blooming Behind Star */}
          <AnimatePresence>
            {hasWished && (
              <motion.span
                key={`glow-${wishCount}`}
                aria-hidden="true"
                initial={{ opacity: 0.25, scale: 0.65 }}
                animate={
                  reducedMotion
                    ? { opacity: 0.55, scale: 1 }
                    : { opacity: [0.35, 0.85, 0.45], scale: [0.75, 1.35, 1.05] }
                }
                transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute h-20 w-20 rounded-full bg-gradient-to-tr from-[#F2C9D4]/65 via-[#F3DEC0]/75 to-[#FADCE4]/65 blur-xl"
              />
            )}
          </AnimatePresence>

          {/* Pinpoint Floating Sparkles on Tap */}
          {wishCount > 0 && !reducedMotion && (
            <div
              key={`sparkles-${wishCount}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              {STAR_SPARKLES.map((sp, idx) => (
                <motion.svg
                  key={idx}
                  width={sp.size}
                  height={sp.size}
                  viewBox="0 0 12 12"
                  fill="none"
                  initial={{ x: 0, y: 0, scale: 0.2, opacity: 0, rotate: 0 }}
                  animate={{
                    x: sp.x,
                    y: sp.y,
                    scale: [0.35, 1.15, 0],
                    opacity: [0, 1, 0],
                    rotate: 45,
                  }}
                  transition={{
                    duration: 1.0,
                    delay: sp.delay,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="absolute"
                >
                  <path
                    d="M6 0L7.3 4.7L12 6L7.3 7.3L6 12L4.7 7.3L0 6L4.7 4.7L6 0Z"
                    fill={sp.color}
                  />
                </motion.svg>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={handleTapStar}
            aria-pressed={hasWished}
            aria-label="Tap the star to make a wish"
            className="group relative flex min-h-[48px] min-w-[48px] cursor-pointer items-center justify-center rounded-full p-2 transition-transform duration-200 hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A26A]"
          >
            <motion.svg
              width="34"
              height="34"
              viewBox="0 0 36 36"
              fill="none"
              aria-hidden="true"
              animate={
                reducedMotion
                  ? undefined
                  : hasWished
                    ? { scale: [1, 1.09, 1], rotate: [0, 3, -3, 0] }
                    : { scale: [1, 1.06, 1], opacity: [0.88, 1, 0.88] }
              }
              transition={{
                duration: 3.4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="drop-shadow-[0_3px_12px_rgba(200,162,106,0.42)]"
            >
              <defs>
                <linearGradient
                  id="editorialWishStar"
                  x1="6"
                  y1="4"
                  x2="30"
                  y2="32"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#FFF8EB" />
                  <stop offset="48%" stopColor="#E6BE7A" />
                  <stop offset="100%" stopColor="#B86077" />
                </linearGradient>
              </defs>
              {/* Delicate 8-point starburst rays */}
              <path
                d="M18 8L19.4 16.6L28 18L19.4 19.4L18 28L16.6 19.4L8 18L16.6 16.6L18 8Z"
                fill="#F6DFE5"
                fillOpacity="0.65"
                transform="rotate(45 18 18) scale(0.72) translate(7 7)"
              />
              {/* Primary crisp 4-point celestial star */}
              <path
                d="M18 3L20.9 14.6L32.5 17.5L20.9 20.4L18 32L15.1 20.4L3.5 17.5L15.1 14.6L18 3Z"
                fill="url(#editorialWishStar)"
                stroke="#A97F46"
                strokeWidth="0.85"
                strokeLinejoin="round"
              />
              {/* Tiny pearl center */}
              <circle cx="18" cy="17.5" r="1.4" fill="#FFFDFB" fillOpacity="0.9" />
            </motion.svg>
          </button>
        </div>

        <span
          aria-hidden="true"
          className="h-px w-12 bg-gradient-to-l from-transparent to-[#C8A26A]/55 sm:w-16"
        />
      </div>

      {/* Editorial Typographic Reveal (No boxed card wrapper) */}
      <AnimatePresence mode="wait">
        {!hasWished ? (
          <motion.button
            key="wish-prompt"
            type="button"
            onClick={handleTapStar}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.25 }}
            className="font-editorial mt-1 min-h-[44px] cursor-pointer px-4 text-base italic tracking-wide text-[#6E4E59] transition-colors hover:text-[#8C4757] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A26A]"
          >
            Tap the star to make a wish ✨
          </motion.button>
        ) : (
          <motion.div
            key="wish-message"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mt-2 flex flex-col items-center px-4 text-center"
          >
            <p className="font-editorial text-xl italic leading-relaxed text-[#2D1820] sm:text-[1.4rem]">
              “Make a wish,{' '}
              <span className="font-cute-script not-italic bg-gradient-to-r from-[#8C3650] via-[#B85772] to-[#A6783A] bg-clip-text text-[1.15em] text-transparent">
                Ramuu
              </span>
              . May all your dreams come true.”
            </p>
            <button
              type="button"
              onClick={handleTapStar}
              className="mt-1 min-h-[44px] cursor-pointer px-3 text-[11px] tracking-[0.16em] text-[#8C4757]/70 uppercase transition-colors hover:text-[#8C4757] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A26A]"
            >
              Tap star to sparkle again
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
