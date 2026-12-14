import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, X } from 'lucide-react';
import { soundEffects } from '../utils/soundEffects';

interface SurpriseGiftBoxProps {
  reducedMotion: boolean;
}

const BOX_SPARKLES = [
  { x: -58, y: -48, size: 6, color: '#C8A26A', delay: 0.02 },
  { x: 56, y: -44, size: 5.5, color: '#D8889D', delay: 0.05 },
  { x: -34, y: -68, size: 5, color: '#E6CFA8', delay: 0.08 },
  { x: 36, y: -64, size: 6, color: '#E59FB2', delay: 0.04 },
  { x: 0, y: -76, size: 6.5, color: '#C8A26A', delay: 0.06 },
  { x: -72, y: -18, size: 4.5, color: '#F2B6C5', delay: 0.09 },
  { x: 74, y: -14, size: 5, color: '#E6CFA8', delay: 0.07 },
];

export function SurpriseGiftBox({ reducedMotion }: SurpriseGiftBoxProps) {
  const [stage, setStage] = useState<'closed' | 'opening' | 'open'>('closed');
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    if (stage !== 'opening') return;
    const timer = window.setTimeout(() => {
      setStage('open');
    }, 520);
    return () => window.clearTimeout(timer);
  }, [stage]);

  const handleOpen = () => {
    if (stage !== 'closed') return;
    soundEffects.playGiftBoxOpen();
    setBurstKey((k) => k + 1);

    if (reducedMotion) {
      setStage('open');
      return;
    }

    setStage('opening');
  };

  const handleClose = () => {
    soundEffects.playSoftTap();
    setStage('closed');
  };

  return (
    <div className="relative flex w-full flex-col items-center">
      {/* Delicate sparkle burst when the box opens */}
      {burstKey > 0 && !reducedMotion && (
        <div
          key={burstKey}
          aria-hidden="true"
          className="pointer-events-none absolute top-10 left-1/2 z-20 -translate-x-1/2"
        >
          {BOX_SPARKLES.map((s, idx) => (
            <motion.span
              key={idx}
              initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
              animate={{
                x: s.x,
                y: s.y,
                scale: [0.4, 1.25, 0],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 0.78,
                delay: s.delay,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                width: s.size,
                height: s.size,
                backgroundColor: s.color,
                boxShadow: `0 0 10px ${s.color}`,
              }}
              className="absolute rounded-full"
            />
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        {stage !== 'open' ? (
          <motion.div
            key="gift-box-closed"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: 8, transition: { duration: 0.22 } }
            }
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            <button
              type="button"
              onClick={handleOpen}
              aria-expanded={false}
              aria-label="Open little pink surprise gift box"
              className="group relative flex min-h-[48px] cursor-pointer flex-col items-center rounded-2xl px-6 py-3 transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A26A] focus-visible:ring-offset-2"
            >
              {/* Soft rose-champagne ambient aura */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2 left-1/2 h-20 w-24 -translate-x-1/2 rounded-full bg-[#F2C9D4]/45 blur-xl transition-transform duration-300 group-hover:scale-110"
              />

              {/* Animated Luxury Pink Gift Box SVG */}
              <motion.div
                animate={
                  stage === 'closed' && !reducedMotion
                    ? { y: [0, -3.5, 0] }
                    : { y: 0 }
                }
                transition={
                  stage === 'closed' && !reducedMotion
                    ? { duration: 3.8, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.2 }
                }
                className="relative"
              >
                <svg
                  width="96"
                  height="88"
                  viewBox="0 0 96 88"
                  fill="none"
                  aria-hidden="true"
                  className="drop-shadow-[0_10px_22px_rgba(140,71,87,0.18)]"
                >
                  <defs>
                    <linearGradient id="giftBoxBodyGrad" x1="16" y1="36" x2="80" y2="82" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#FADCE4" />
                      <stop offset="55%" stopColor="#F1BAC8" />
                      <stop offset="100%" stopColor="#E49EB0" />
                    </linearGradient>
                    <linearGradient id="giftBoxLidGrad" x1="10" y1="24" x2="86" y2="40" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#FDEAF0" />
                      <stop offset="100%" stopColor="#F3C3D0" />
                    </linearGradient>
                    <linearGradient id="giftRibbonGold" x1="42" y1="16" x2="54" y2="82" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#F3DEC0" />
                      <stop offset="50%" stopColor="#C8A26A" />
                      <stop offset="100%" stopColor="#A97F46" />
                    </linearGradient>
                    <linearGradient id="giftBowRose" x1="24" y1="8" x2="72" y2="28" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#F7D2DC" />
                      <stop offset="100%" stopColor="#C86D84" />
                    </linearGradient>
                  </defs>

                  {/* Ground shadow */}
                  <ellipse cx="48" cy="83" rx="30" ry="3.5" fill="#8C4757" fillOpacity="0.12" />

                  {/* Box Base */}
                  <rect
                    x="17"
                    y="38"
                    width="62"
                    height="42"
                    rx="7"
                    fill="url(#giftBoxBodyGrad)"
                    stroke="#C8A26A"
                    strokeOpacity="0.45"
                    strokeWidth="1"
                  />

                  {/* Subtle under-lid shadow */}
                  <rect x="17.5" y="38.5" width="61" height="5" fill="#8C4757" fillOpacity="0.1" />

                  {/* Vertical Silk Gold Ribbon on Base */}
                  <rect x="43" y="38" width="10" height="42" fill="url(#giftRibbonGold)" />
                  <line x1="43" y1="38" x2="43" y2="80" stroke="#FFFDFB" strokeOpacity="0.55" strokeWidth="0.7" />
                  <line x1="53" y1="38" x2="53" y2="80" stroke="#8C4757" strokeOpacity="0.18" strokeWidth="0.7" />

                  {/* Animated Lid + Ribbon Bow Group */}
                  <motion.g
                    initial={{ y: 0, rotate: 0 }}
                    animate={
                      stage === 'opening'
                        ? { y: -22, rotate: -13, opacity: 0 }
                        : { y: 0, rotate: 0, opacity: 1 }
                    }
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    style={{ originX: '20px', originY: '36px' }}
                  >
                    {/* Lid */}
                    <rect
                      x="12"
                      y="26"
                      width="72"
                      height="14"
                      rx="5"
                      fill="url(#giftBoxLidGrad)"
                      stroke="#C8A26A"
                      strokeOpacity="0.5"
                      strokeWidth="1"
                    />
                    {/* Ribbon across Lid */}
                    <rect x="42.5" y="26" width="11" height="14" rx="1" fill="url(#giftRibbonGold)" />

                    {/* Sculpted Ribbon Bow */}
                    <path
                      d="M47.5 26C38 26 27 21.5 28.5 14.5C29.8 8.8 39 11.5 46.5 23.5"
                      fill="url(#giftBowRose)"
                      stroke="#A9586E"
                      strokeOpacity="0.5"
                      strokeWidth="0.9"
                    />
                    <path
                      d="M48.5 26C58 26 69 21.5 67.5 14.5C66.2 8.8 57 11.5 49.5 23.5"
                      fill="url(#giftBowRose)"
                      stroke="#A9586E"
                      strokeOpacity="0.5"
                      strokeWidth="0.9"
                    />
                    {/* Bow Inner Folds */}
                    <path
                      d="M34 17.5C37 16 41.5 18 44.5 22.5"
                      stroke="#FFFDFB"
                      strokeOpacity="0.65"
                      strokeWidth="1"
                      strokeLinecap="round"
                    />
                    <path
                      d="M62 17.5C59 16 54.5 18 51.5 22.5"
                      stroke="#FFFDFB"
                      strokeOpacity="0.65"
                      strokeWidth="1"
                      strokeLinecap="round"
                    />
                    {/* Champagne Gold Center Knot */}
                    <rect
                      x="43.5"
                      y="20.5"
                      width="9"
                      height="7"
                      rx="3.2"
                      fill="url(#giftRibbonGold)"
                      stroke="#FFFDFB"
                      strokeOpacity="0.5"
                      strokeWidth="0.7"
                    />
                  </motion.g>
                </svg>
              </motion.div>

              <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] text-[#8C4757] uppercase">
                <Sparkles className="h-3.5 w-3.5 text-[#C8A26A]" aria-hidden="true" />
                <span>Chotto Ekta Surprise</span>
              </span>
              <span className="font-editorial mt-0.5 text-sm italic text-[#6E4E59] transition-colors group-hover:text-[#2D1820]">
                Ramuu, box-ta khulo to
              </span>
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="gift-box-revealed"
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.95 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 8, scale: 0.96, transition: { duration: 0.22 } }
            }
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full rounded-2xl border border-[#C8A26A]/45 bg-[#FFFDFB]/95 px-6 py-6 text-center shadow-[0_18px_44px_rgba(140,71,87,0.1)]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[6px] rounded-[11px] border border-[#C8A26A]/18"
            />

            <div className="relative flex flex-col items-center">
              <span className="mb-2 text-[11px] font-semibold tracking-[0.2em] text-[#8C4757] uppercase">
                Tomar Jonno · Amar Ramuu
              </span>

              <h3 className="font-cute-script bg-gradient-to-r from-[#8C3650] via-[#C25E78] to-[#B07E3B] bg-clip-text text-[1.65rem] leading-[1.3] text-transparent">
                Amar Jaan Ramuu,
              </h3>

              <p className="font-letter-body mt-2.5 max-w-md text-[0.98rem] leading-[1.8] text-[#3D212B]">
                Joto bochor-i ashuk na keno, amar moner shobcheye priyo jaiga-ta shobshomoy tomar-i thakbe. Amar protita din eto shundor, hashi-khushi ar valobashay voriye rakhar jonno onek onek valobasha.
              </p>

              <p className="font-cute-hand mt-3 text-[1.28rem] font-bold text-[#9E3B55]">
                Shobshomoy amar pashe theko, amar Ramuu ❤️
              </p>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Close surprise box message"
                className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C8A26A]/35 bg-[#FBF7F4] px-4 text-xs font-medium text-[#6E4E59] transition-colors hover:bg-[#F6DFE5]/55 hover:text-[#2D1820] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A26A]"
              >
                <X className="h-3.5 w-3.5 text-[#8C4757]" aria-hidden="true" />
                <span>Box bondho koro</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
