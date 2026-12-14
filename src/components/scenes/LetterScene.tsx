import { useState, useEffect, useRef, type CSSProperties } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, PenLine, Check, RotateCcw, ChevronUp } from 'lucide-react';
import { PrimaryButton } from '../PrimaryButton';
import { RosePetalsLayer } from '../RosePetalsLayer';
import { SurpriseGiftBox } from '../SurpriseGiftBox';
import { soundEffects } from '../../utils/soundEffects';
import type { LetterContent, SurpriseContent } from '../../data/surpriseContent';
import cherryCanopyTopRight from '../../assets/images/cherry_canopy_topright_1797183795631.jpg';

interface LetterSceneProps {
  eyebrow: SurpriseContent['letter']['eyebrow'];
  closedHint: SurpriseContent['letter']['closedHint'];
  cta: SurpriseContent['letter']['cta'];
  letter: LetterContent;
  onUpdateLetter: (updated: LetterContent) => void;
  onResetLetter: () => void;
  onContinue: () => void;
  reducedMotion: boolean;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const PHRASE_STYLES: Record<string, string> = {
  'notun bochor': 'font-cute-script text-[1.02em] text-[#9F6B27]',
  special: 'font-cute-script text-[1.05em] text-[#B54363]',
  'ofuronto khushi': 'font-cute-hand text-[1.28em] font-bold text-[#B54363]',
  'shundor shob smriti': 'font-cute-script text-[1.02em] text-[#9F6B27]',
  'oshonkho hashi': 'font-cute-hand text-[1.28em] font-bold text-[#9C3E68]',
  'tomar mon ja ja chay': 'font-cute-hand text-[1.24em] font-bold text-[#8C4757]',
  'shundor ekta ongsho': 'font-cute-script text-[0.95em] text-[#B54363]',
  'onek dhonnobad': 'font-cute-hand text-[1.18em] font-bold text-[#9F6B27]',
  'hashar moto karon': 'font-cute-hand text-[1.2em] font-bold text-[#9C3E68]',
  'endless happiness': 'font-cute-hand text-[1.28em] font-bold text-[#B54363]',
  'beautiful memories': 'font-cute-script text-[1.02em] text-[#9F6B27]',
  'countless smiles': 'font-cute-hand text-[1.28em] font-bold text-[#9C3E68]',
  'beautiful part of my life': 'font-cute-script text-[0.95em] text-[#B54363]',
  'reasons to smile': 'font-cute-hand text-[1.2em] font-bold text-[#9C3E68]',
  Ramuu: 'font-cute-script text-[1em] text-[#8C4757]',
};

const PHRASE_REGEX =
  /(notun bochor|ofuronto khushi|shundor shob smriti|oshonkho hashi|tomar mon ja ja chay|shundor ekta ongsho|onek dhonnobad|hashar moto karon|endless happiness|beautiful memories|countless smiles|beautiful part of my life|reasons to smile|special|Ramuu)/g;

function highlightPhrases(segment: string) {
  const parts = segment.split(PHRASE_REGEX);
  return parts.map((part, idx) => {
    const style = PHRASE_STYLES[part];
    if (style) {
      return (
        <span key={idx} className={style}>
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function renderStyledParagraph(text: string, useDropCap: boolean) {
  if (useDropCap && text.length > 1 && /^[A-Za-z]/.test(text[0])) {
    return (
      <>
        <span className="font-editorial float-left mt-1 mr-2.5 bg-gradient-to-br from-[#8C4757] to-[#B07E3B] bg-clip-text text-[2.65rem] leading-[0.8] font-semibold italic text-transparent">
          {text[0]}
        </span>
        {highlightPhrases(text.slice(1))}
      </>
    );
  }
  return highlightPhrases(text);
}

function StyledSignature({ text }: { text: string }) {
  const match = text.match(/^(.*?)(\s*[❤️💖💕✨🌸]+)\s*$/u);
  const words = match ? match[1] : text;
  const emoji = match ? match[2].trim() : '';

  return (
    <>
      <span className="font-cute-script -my-1 inline-block bg-gradient-to-r from-[#7D3548] via-[#B85772] to-[#A6783A] bg-clip-text px-1.5 py-1 text-[1.5rem] leading-[1.38] text-transparent sm:text-[1.75rem]">
        {words}
      </span>
      {emoji ? (
        <span className="text-lg align-middle" aria-hidden="true">
          {emoji}
        </span>
      ) : null}
    </>
  );
}

const SEAL_SPARKLES = [
  { x: -34, y: -28, size: 7, delay: 0.04, color: '#FFF6DC', isStar: true },
  { x: 36, y: -24, size: 6, delay: 0.07, color: '#E6CFA8', isStar: false },
  { x: -44, y: 6, size: 5, delay: 0.09, color: '#E6CFA8', isStar: false },
  { x: 42, y: 12, size: 7, delay: 0.05, color: '#FFF6DC', isStar: true },
  { x: -18, y: -42, size: 5.5, delay: 0.08, color: '#C8A26A', isStar: false },
  { x: 20, y: -38, size: 6, delay: 0.03, color: '#FFF6DC', isStar: true },
  { x: -26, y: 30, size: 5, delay: 0.1, color: '#C8A26A', isStar: false },
  { x: 24, y: 32, size: 5.5, delay: 0.06, color: '#E6CFA8', isStar: false },
];

const LETTER_GOLD_MOTES = [
  { id: 'lm-1', left: '16%', top: '24%', size: 5, x: 10, y: -20, opacity: 0.5, duration: 6.5, delay: '0s' },
  { id: 'lm-2', left: '28%', top: '34%', size: 4, x: -8, y: -16, opacity: 0.42, duration: 7.4, delay: '1.2s' },
  { id: 'lm-3', left: '74%', top: '27%', size: 5, x: -10, y: -22, opacity: 0.48, duration: 6.8, delay: '0.6s' },
  { id: 'lm-4', left: '82%', top: '42%', size: 4, x: 8, y: -15, opacity: 0.4, duration: 8.1, delay: '2.1s' },
  { id: 'lm-5', left: '20%', top: '64%', size: 4.5, x: 12, y: -18, opacity: 0.44, duration: 7.2, delay: '1.5s' },
  { id: 'lm-6', left: '78%', top: '68%', size: 5, x: -9, y: -19, opacity: 0.46, duration: 7.8, delay: '0.9s' },
  { id: 'lm-7', left: '42%', top: '19%', size: 4, x: 6, y: -14, opacity: 0.38, duration: 8.4, delay: '2.6s' },
  { id: 'lm-8', left: '61%', top: '76%', size: 4.5, x: -7, y: -16, opacity: 0.4, duration: 6.9, delay: '1.8s' },
];

interface LetterDepthPetal {
  id: string;
  startX: string;
  startY: string;
  driftX: number;
  driftY: number;
  size: number;
  opacity: number;
  softness: 'soft' | 'bokeh';
  duration: number;
  delay: number;
  rotateFrom: number;
  rotateTo: number;
  layerClass: string;
}

const LETTER_DEPTH_PETALS: LetterDepthPetal[] = [
  // Background softly blurred petals behind envelope & letter
  {
    id: 'l-far-1',
    startX: '15%',
    startY: '14%',
    driftX: 110,
    driftY: 360,
    size: 11,
    opacity: 0.28,
    softness: 'soft',
    duration: 18,
    delay: 0.4,
    rotateFrom: -20,
    rotateTo: 32,
    layerClass: 'z-[2]',
  },
  {
    id: 'l-far-2',
    startX: '80%',
    startY: '16%',
    driftX: -95,
    driftY: 390,
    size: 10,
    opacity: 0.26,
    softness: 'soft',
    duration: 21,
    delay: 5.2,
    rotateFrom: 16,
    rotateTo: -38,
    layerClass: 'z-[2]',
  },
  {
    id: 'l-far-3',
    startX: '24%',
    startY: '48%',
    driftX: 90,
    driftY: 280,
    size: 13,
    opacity: 0.22,
    softness: 'bokeh',
    duration: 19,
    delay: 9.6,
    rotateFrom: -12,
    rotateTo: 28,
    layerClass: 'z-[2]',
  },
  // Foreground softly diffused bokeh petals drifting along outer margins
  {
    id: 'l-near-1',
    startX: '10%',
    startY: '22%',
    driftX: 85,
    driftY: 420,
    size: 22,
    opacity: 0.18,
    softness: 'bokeh',
    duration: 15.5,
    delay: 2.1,
    rotateFrom: 12,
    rotateTo: -42,
    layerClass: 'z-[36]',
  },
  {
    id: 'l-near-2',
    startX: '84%',
    startY: '34%',
    driftX: -75,
    driftY: 360,
    size: 24,
    opacity: 0.16,
    softness: 'bokeh',
    duration: 16.5,
    delay: 6.8,
    rotateFrom: -24,
    rotateTo: 34,
    layerClass: 'z-[36]',
  },
  {
    id: 'l-near-3',
    startX: '76%',
    startY: '62%',
    driftX: -65,
    driftY: 220,
    size: 20,
    opacity: 0.17,
    softness: 'bokeh',
    duration: 14.5,
    delay: 11.2,
    rotateFrom: 20,
    rotateTo: -30,
    layerClass: 'z-[36]',
  },
];

export function LetterScene({
  eyebrow,
  closedHint,
  cta,
  letter,
  onUpdateLetter,
  onResetLetter,
  onContinue,
  reducedMotion,
  isOpen,
  onOpenChange,
}: LetterSceneProps) {
  const [stage, setStage] = useState<'closed' | 'opening' | 'open'>(isOpen ? 'open' : 'closed');
  const [isEditing, setIsEditing] = useState(false);
  const prevIsOpenRef = useRef(isOpen);
  const isOpeningLockRef = useRef(false);

  const [draftSalutation, setDraftSalutation] = useState(letter.salutation);
  const [draftBody, setDraftBody] = useState(letter.paragraphs.join('\n\n'));
  const [draftClosing, setDraftClosing] = useState(letter.closing);
  const [draftSignature, setDraftSignature] = useState(letter.signature);

  useEffect(() => {
    setDraftSalutation(letter.salutation);
    setDraftBody(letter.paragraphs.join('\n\n'));
    setDraftClosing(letter.closing);
    setDraftSignature(letter.signature);
  }, [letter]);

  useEffect(() => {
    if (prevIsOpenRef.current && !isOpen) {
      isOpeningLockRef.current = false;
      setStage('closed');
      setIsEditing(false);
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    if (stage !== 'opening') return;
    // Seal breaks & sparkles (0-0.30s) -> flap unfolds (0.16-0.78s) -> letter slides up (0.58-1.26s)
    const openTimer = window.setTimeout(() => {
      isOpeningLockRef.current = false;
      setStage('open');
      onOpenChange(true);
    }, 1260);
    return () => {
      window.clearTimeout(openTimer);
    };
  }, [stage, onOpenChange]);

  const handleOpenEnvelope = () => {
    if (stage !== 'closed' || isOpeningLockRef.current) return;
    isOpeningLockRef.current = true;
    soundEffects.playEnvelopeOpen();
    if (reducedMotion) {
      isOpeningLockRef.current = false;
      setStage('open');
      onOpenChange(true);
      return;
    }
    setStage('opening');
  };

  const handleFoldEnvelope = () => {
    isOpeningLockRef.current = false;
    soundEffects.playSoftTap();
    setIsEditing(false);
    setStage('closed');
    onOpenChange(false);
  };

  const handleSaveEdit = () => {
    soundEffects.playSoftTap();
    const cleanedParagraphs = draftBody
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    onUpdateLetter({
      dateLabel: letter.dateLabel,
      salutation: draftSalutation.trim() || 'Priyo Ramuu,',
      paragraphs:
        cleanedParagraphs.length > 0 ? cleanedParagraphs : ['Happy New Year, Ramuu.'],
      closing: draftClosing.trim(),
      signature: draftSignature.trim() || 'Happy New Year, Ramuu. ❤️',
    });
    setIsEditing(false);
  };

  const handleResetEdit = () => {
    soundEffects.playSoftTap();
    onResetLetter();
    setIsEditing(false);
  };

  return (
    <section
      aria-label="Personal Letter"
      className="paper-grain relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-x-hidden bg-[#FCF8F6] px-7 pt-24 pb-16 sm:px-10"
    >
      {/* Quiet warm blush & champagne-gold ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(246, 223, 229, 0.72) 0%, rgba(252, 248, 246, 0.94) 64%, #FCF8F6 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 sm:h-[620px] sm:w-[620px]"
        style={{
          background:
            'radial-gradient(circle, rgba(230, 207, 168, 0.24) 0%, rgba(242, 201, 212, 0.16) 44%, transparent 72%)',
        }}
      />

      {/* Delicate floating champagne-gold particles */}
      {!reducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {LETTER_GOLD_MOTES.map((mote) => {
            const moteStyle: CSSProperties & Record<string, string | number> = {
              left: mote.left,
              top: mote.top,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              background:
                'radial-gradient(circle, rgba(255, 248, 225, 0.95) 0%, rgba(200, 162, 106, 0.55) 55%, transparent 100%)',
              '--mote-x': `${mote.x}px`,
              '--mote-y': `${mote.y}px`,
              '--mote-opacity': mote.opacity,
              '--mote-duration': `${mote.duration}s`,
              '--mote-delay': mote.delay,
            };
            return (
              <span
                key={mote.id}
                style={moteStyle}
                className="animate-letter-mote absolute rounded-full"
              />
            );
          })}
        </div>
      )}

      {/* Delicate static cherry blossom branches in the upper corners */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] isolate overflow-hidden transform-gpu"
      >
        <div
          className="absolute -top-2 -left-2 w-[210px] select-none opacity-55 sm:w-[300px] md:w-[360px] lg:w-[410px]"
          style={{
            maskImage:
              'radial-gradient(ellipse 90% 85% at 12% 12%, black 38%, rgba(0, 0, 0, 0.5) 68%, transparent 95%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 90% 85% at 12% 12%, black 38%, rgba(0, 0, 0, 0.5) 68%, transparent 95%)',
          }}
        >
          <img
            src={cherryCanopyTopRight}
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            className="h-auto w-full -scale-x-100 object-contain object-left-top mix-blend-multiply"
          />
        </div>
        <div
          className="absolute -top-2 -right-2 w-[210px] select-none opacity-55 sm:w-[300px] md:w-[360px] lg:w-[410px]"
          style={{
            maskImage:
              'radial-gradient(ellipse 90% 85% at 88% 12%, black 38%, rgba(0, 0, 0, 0.5) 68%, transparent 95%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 90% 85% at 88% 12%, black 38%, rgba(0, 0, 0, 0.5) 68%, transparent 95%)',
          }}
        >
          <img
            src={cherryCanopyTopRight}
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            className="h-auto w-full object-contain object-right-top mix-blend-multiply"
          />
        </div>
      </div>

      {/* Depth-varied soft-focus background & foreground rose petals */}
      {!reducedMotion &&
        LETTER_DEPTH_PETALS.map((petal) => {
          const petalStyle: CSSProperties & Record<string, string | number> = {
            left: petal.startX,
            top: petal.startY,
            '--drift-x': `${petal.driftX}px`,
            '--drift-y': `${petal.driftY}px`,
            '--rot-from': `${petal.rotateFrom}deg`,
            '--rot-mid': `${petal.rotateFrom + 16}deg`,
            '--rot-to': `${petal.rotateTo}deg`,
            '--petal-opacity': petal.opacity,
            '--petal-duration': `${petal.duration}s`,
            '--petal-delay': `${petal.delay}s`,
          };
          const gradId = `letterDepthPetal-${petal.id}`;

          return (
            <svg
              key={petal.id}
              aria-hidden="true"
              width={petal.size}
              height={petal.size}
              viewBox="0 0 24 24"
              fill="none"
              style={petalStyle}
              className={`animate-depth-petal pointer-events-none absolute ${petal.layerClass}`}
            >
              <defs>
                <radialGradient id={gradId} cx="50%" cy="50%" r="55%">
                  <stop
                    offset="0%"
                    stopColor="#F3B8C8"
                    stopOpacity={petal.softness === 'bokeh' ? '0.86' : '0.96'}
                  />
                  <stop
                    offset="62%"
                    stopColor="#F3B8C8"
                    stopOpacity={petal.softness === 'bokeh' ? '0.48' : '0.74'}
                  />
                  <stop offset="100%" stopColor="#F3B8C8" stopOpacity="0" />
                </radialGradient>
              </defs>
              <path
                d="M12 21C5.5 18.5 3.5 9.5 8 4.8C9.8 2.9 11.4 4.2 12 5.6C12.6 4.2 14.2 2.9 16 4.8C20.5 9.5 18.5 18.5 12 21Z"
                fill={`url(#${gradId})`}
              />
            </svg>
          );
        })}

      <RosePetalsLayer density="whisper" reducedMotion={reducedMotion} />

      <div className="relative z-10 flex w-full max-w-[560px] flex-col items-center">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className={`${stage !== 'open' ? 'mb-3' : 'mb-7'} text-xs font-medium tracking-[0.22em] text-[#8C4757] uppercase transition-[margin] duration-300`}
        >
          {eyebrow}
        </motion.p>

        {/* Refined champagne-gold floral ornament divider between heading and envelope */}
        {stage !== 'open' && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scaleX: 0.8 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="mb-4 flex items-center justify-center gap-2.5"
          >
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#C8A26A]/65" />
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="text-[#C8A26A]">
              <path
                d="M8 1.2C9.2 3.2 9.4 5.2 8 6.8C6.6 5.2 6.8 3.2 8 1.2Z"
                fill="currentColor"
                fillOpacity="0.72"
              />
              <path
                d="M8 14.8C9.2 12.8 9.4 10.8 8 9.2C6.6 10.8 6.8 12.8 8 14.8Z"
                fill="currentColor"
                fillOpacity="0.72"
              />
              <path
                d="M1.2 8C3.2 6.8 5.2 6.6 6.8 8C5.2 9.4 3.2 9.2 1.2 8Z"
                fill="currentColor"
                fillOpacity="0.72"
              />
              <path
                d="M14.8 8C12.8 6.8 10.8 6.6 9.2 8C10.8 9.4 12.8 9.2 14.8 8Z"
                fill="currentColor"
                fillOpacity="0.72"
              />
              <circle cx="8" cy="8" r="1.4" fill="#E6CFA8" stroke="currentColor" strokeWidth="0.7" />
            </svg>
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#C8A26A]/65" />
          </motion.div>
        )}

        <div className="perspective-1200 relative flex w-full flex-col items-center">
          <AnimatePresence mode="popLayout">
            {stage !== 'open' ? (
            <motion.div
              key="envelope"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      y: 54,
                      scale: 0.95,
                      transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
                    }
              }
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex flex-col items-center"
            >
              {/* Subtle champagne-gold radiance behind the envelope */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[340px] w-[420px] -translate-x-1/2 -translate-y-1/2 transition-all duration-700 sm:h-[420px] sm:w-[520px] ${
                  stage === 'opening' ? 'scale-110 opacity-100' : 'scale-100 opacity-90'
                }`}
                style={{
                  background:
                    'radial-gradient(ellipse, rgba(230, 207, 168, 0.36) 0%, rgba(246, 223, 229, 0.2) 48%, transparent 74%)',
                }}
              />

              {/* Realistic Tactile Envelope */}
              <motion.div
                animate={
                  stage === 'closed' && !reducedMotion
                    ? { y: [0, -6, 0] }
                    : stage === 'opening' && !reducedMotion
                      ? { y: [0, 2, 0], scale: [1, 0.992, 1.01, 1] }
                      : { y: 0 }
                }
                transition={
                  stage === 'closed' && !reducedMotion
                    ? { duration: 4.8, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
                }
              >
                <button
                  type="button"
                  onClick={handleOpenEnvelope}
                  disabled={stage !== 'closed'}
                  aria-busy={stage === 'opening'}
                  aria-label="Open personal letter envelope"
                  className={`group perspective-1200 relative h-[214px] w-[310px] rounded-2xl text-left transition-transform duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A26A] focus-visible:ring-offset-4 sm:h-[256px] sm:w-[390px] ${
                    stage === 'closed'
                      ? 'cursor-pointer hover:-translate-y-1 active:scale-[0.985]'
                      : 'pointer-events-none cursor-default'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="absolute -inset-x-3 -bottom-4 h-10 rounded-full bg-[#8C4757]/12 blur-xl transition-transform duration-300 group-hover:scale-105"
                  />

                  {/* Layer 0 (z-[5]): Opened Inner Flap (unfolds smoothly upward from -90deg -> -6deg with matched angular momentum) */}
                  <motion.div
                    initial={{ rotateX: -90, opacity: 0 }}
                    animate={
                      stage === 'opening'
                        ? { rotateX: -6, opacity: 1 }
                        : { rotateX: -90, opacity: 0 }
                    }
                    transition={{
                      rotateX: {
                        duration: 0.38,
                        delay: 0.44,
                        ease: [0.22, 0.65, 0.36, 1],
                      },
                      opacity: {
                        duration: 0.01,
                        delay: 0.44,
                      },
                    }}
                    style={{ transformOrigin: 'bottom center' }}
                    className="pointer-events-none absolute inset-x-0 bottom-full z-[5] h-[140px] sm:h-[166px]"
                  >
                    <svg
                      viewBox="0 0 390 166"
                      fill="none"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="h-full w-full drop-shadow-[0_-4px_10px_rgba(140,71,87,0.08)]"
                    >
                      <path
                        d="M14 166L186 22C191 17.8 199 17.8 204 22L376 166H14Z"
                        fill="#EFD4DC"
                      />
                      <path
                        d="M20 164L186 27C191 23 199 23 204 27L370 164"
                        stroke="#C8A26A"
                        strokeOpacity="0.32"
                        strokeWidth="1"
                      />
                    </svg>
                  </motion.div>

                  {/* Layer 1 (z-10): Envelope Back Interior */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 z-10 overflow-hidden rounded-2xl border border-[#C8A26A]/35 bg-[#E7C9D1] shadow-[0_20px_50px_rgba(45,24,32,0.09)]"
                  >
                    <div
                      className="h-full w-full opacity-75"
                      style={{
                        background:
                          'linear-gradient(180deg, #D9B4BF 0%, #E7C9D1 46%, #E5C4CE 100%)',
                      }}
                    />
                  </div>

                  {/* Layer 2 (z-[15]): Unclipped Ivory Letter Sliding Cleanly Out of Pocket */}
                  <motion.div
                    initial={{ y: 12, scale: 0.96, rotateX: 4 }}
                    animate={
                      stage === 'opening'
                        ? { y: -148, scale: 1, rotateX: 0 }
                        : { y: 12, scale: 0.96, rotateX: 4 }
                    }
                    transition={{
                      duration: 0.68,
                      delay: 0.56,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="pointer-events-none absolute inset-x-4 top-4 bottom-3 z-[15] rounded-2xl border border-[#C8A26A]/38 bg-[#FFFDFB] px-6 py-5 shadow-[0_14px_34px_rgba(140,71,87,0.12)]"
                  >
                    <div className="flex items-center justify-between border-b border-[#E6CFA8]/45 pb-2.5">
                      <p className="text-[10px] font-semibold tracking-[0.2em] text-[#8C4757]/80 uppercase">
                        {letter.dateLabel}
                      </p>
                      <span className="font-cute-hand text-base font-bold text-[#B5546E]">
                        For Ramuu
                      </span>
                    </div>
                    <p className="font-cute-script mt-3 text-xl text-[#8C4757]">
                      {letter.salutation}
                    </p>
                    <div aria-hidden="true" className="mt-3 space-y-2 opacity-40">
                      <div className="h-[1px] w-4/5 bg-[#C8A26A]/35" />
                      <div className="h-[1px] w-2/3 bg-[#C8A26A]/25" />
                    </div>
                  </motion.div>

                  {/* Layer 3 (z-20): Front Envelope Pocket Folds */}
                  <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-2xl">
                    <svg
                      viewBox="0 0 390 256"
                      fill="none"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="h-full w-full"
                    >
                      <path d="M0 8L195 138L0 256V8Z" fill="#F0D7DE" />
                      <path d="M390 8L195 138L390 256V8Z" fill="#ECD2D9" />
                      <path d="M0 256L195 124L390 256H0Z" fill="#F6E3E8" />
                      <path
                        d="M0 256L195 124L390 256"
                        stroke="#C8A26A"
                        strokeOpacity="0.34"
                        strokeWidth="1"
                      />
                    </svg>
                  </div>

                  {/* Layer 4 (z-30): Front Closing Flap (lifts smoothly 0 -> +90deg with subtle paper depth) */}
                  <motion.div
                    initial={{ rotateX: 0, opacity: 1 }}
                    animate={
                      stage === 'opening'
                        ? { rotateX: 90, opacity: 0 }
                        : { rotateX: 0, opacity: 1 }
                    }
                    transition={{
                      rotateX: {
                        duration: 0.28,
                        delay: 0.16,
                        ease: [0.36, 0, 0.78, 0.55],
                      },
                      opacity: {
                        duration: 0.01,
                        delay: 0.44,
                      },
                    }}
                    style={{ transformOrigin: 'top center' }}
                    className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[140px] sm:h-[166px]"
                  >
                    <svg
                      viewBox="0 0 390 166"
                      fill="none"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="h-full w-full drop-shadow-[0_6px_12px_rgba(140,71,87,0.1)]"
                    >
                      <path
                        d="M0 14C0 6.26801 6.26801 0 14 0H376C383.732 0 390 6.26801 390 14L204 148C198.7 151.8 191.3 151.8 186 148L0 14Z"
                        fill="#F9EAEF"
                      />
                      <path
                        d="M2 13L186 147C191.3 150.8 198.7 150.8 204 147L388 13"
                        stroke="#C8A26A"
                        strokeOpacity="0.4"
                        strokeWidth="1"
                      />
                    </svg>
                  </motion.div>

                  {/* Layer 5 (z-40): Seal-Breaking Golden Sparkles, Bloom & Realistic Unfastening */}
                  {stage === 'opening' && !reducedMotion && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[54%] left-1/2 z-40 -translate-x-1/2 -translate-y-1/2"
                    >
                      {/* Warm champagne bloom flash */}
                      <motion.span
                        initial={{ scale: 0.4, opacity: 0.8 }}
                        animate={{ scale: 1.9, opacity: 0 }}
                        transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute -top-10 -left-10 h-20 w-20 rounded-full"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(255, 246, 220, 0.75) 0%, rgba(230, 207, 168, 0.28) 50%, transparent 74%)',
                        }}
                      />
                      {/* Subtle unseal shimmer ring */}
                      <motion.span
                        initial={{ scale: 0.82, opacity: 0.7 }}
                        animate={{ scale: 1.75, opacity: 0 }}
                        transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute -top-[34px] -left-[34px] h-[68px] w-[68px] rounded-full border border-[#E6CFA8]/80"
                      />
                      {/* Soft golden sparkles radiating from the broken seal */}
                      {SEAL_SPARKLES.map((spark, idx) => (
                        <motion.span
                          key={idx}
                          initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
                          animate={{
                            x: spark.x,
                            y: spark.y,
                            scale: [0.4, 1.15, 0],
                            opacity: [0, 0.95, 0],
                            rotate: spark.isStar ? [0, 45] : 0,
                          }}
                          transition={{
                            duration: 0.56,
                            delay: spark.delay,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          style={{
                            width: spark.size,
                            height: spark.size,
                            marginLeft: -spark.size / 2,
                            marginTop: -spark.size / 2,
                            backgroundColor: spark.isStar ? 'transparent' : spark.color,
                          }}
                          className="absolute rounded-full"
                        >
                          {spark.isStar && (
                            <svg viewBox="0 0 12 12" fill="none" className="h-full w-full">
                              <path
                                d="M6 0L7.3 4.7L12 6L7.3 7.3L6 12L4.7 7.3L0 6L4.7 4.7L6 0Z"
                                fill={spark.color}
                              />
                            </svg>
                          )}
                        </motion.span>
                      ))}
                    </div>
                  )}

                  <motion.div
                    initial={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                    animate={
                      stage === 'opening'
                        ? { opacity: [1, 1, 0], scale: [1, 0.92, 1.12], y: [0, 1, -10], rotate: [0, -3, 6] }
                        : { opacity: 1, scale: 1, y: 0, rotate: 0 }
                    }
                    transition={{
                      duration: 0.32,
                      times: [0, 0.32, 1],
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="pointer-events-none absolute top-[54%] left-1/2 z-40 -translate-x-1/2 -translate-y-1/2"
                  >
                    <div className="relative flex h-[68px] w-[68px] items-center justify-center transition-transform duration-300 group-hover:scale-106 group-active:scale-95">
                      {/* Delicate champagne-gold ambient glow around the wax seal */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute h-[104px] w-[104px] rounded-full transition-opacity duration-300 group-hover:opacity-100"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(243, 229, 199, 0.58) 0%, rgba(200, 162, 106, 0.24) 46%, transparent 74%)',
                        }}
                      />
                      <svg
                        viewBox="0 0 68 68"
                        fill="none"
                        aria-hidden="true"
                        className="absolute inset-0 h-full w-full drop-shadow-[0_8px_16px_rgba(140,71,87,0.26)]"
                      >
                        <defs>
                          <radialGradient id="waxGoldClean" cx="35%" cy="30%" r="70%">
                            <stop offset="0%" stopColor="#F3E5C7" />
                            <stop offset="55%" stopColor="#C8A26A" />
                            <stop offset="100%" stopColor="#9A733E" />
                          </radialGradient>
                        </defs>
                        <path
                          d="M34 3C40 3 44.5 6 49.5 7.2C54.8 8.5 59 13.2 61.4 18.4C63.8 23.6 65.2 28.4 65.2 34C65.2 39.6 62.8 44.8 60.4 49.6C58 54.4 54.4 58.6 49.2 61C44 63.4 39.6 65.2 34 65.2C28.4 65.2 23.6 62.8 18.8 60.4C14 58 9.8 54.4 7.4 49.2C5 44 3 39.6 3 34C3 28.4 5.4 23.2 7.8 18.4C10.2 13.6 13.8 9 19 6.6C24.2 4.2 28 3 34 3Z"
                          fill="url(#waxGoldClean)"
                        />
                        {stage === 'opening' && (
                          <path
                            d="M17 20L27 29L24 38L33 46L39 54"
                            stroke="#FFFDFB"
                            strokeOpacity="0.65"
                            strokeWidth="1.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                      </svg>
                      <div className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#FFFDFB]/45">
                        <span className="font-editorial text-xl font-semibold italic text-[#432B15]">
                          R
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </button>
              </motion.div>

              <button
                type="button"
                onClick={handleOpenEnvelope}
                disabled={stage !== 'closed'}
                className={`mt-7 min-h-[44px] px-4 text-xs font-medium tracking-[0.16em] text-[#6E4E59] uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A26A] ${
                  stage === 'closed'
                    ? 'cursor-pointer hover:text-[#2D1820]'
                    : 'pointer-events-none opacity-60'
                }`}
              >
                {closedHint}
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="letter-sheet"
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -16, scale: 0.91, rotateX: 11 }
              }
              animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 18, scale: 0.96, transition: { duration: 0.28 } }
              }
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: 'top center' }}
              className="perspective-1200 w-full"
            >
              {/* Clean, Breathable Warm Ivory Stationery */}
              <article className="relative mx-auto w-full rounded-3xl border border-[#C8A26A]/35 bg-[#FFFDFB]/96 px-6 py-8 shadow-[0_24px_64px_rgba(140,71,87,0.08)] sm:px-11 sm:py-11">
                {/* Soft unfolding paper crease sheen that clears smoothly */}
                {!reducedMotion && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ opacity: 0.45 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 0.9, delay: 0.12, ease: 'easeOut' }}
                    className="pointer-events-none absolute inset-x-4 top-1/2 h-16 -translate-y-1/2"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent 0%, rgba(200, 162, 106, 0.08) 50%, transparent 100%)',
                    }}
                  />
                )}
                {/* Delicate inset cotton-paper border */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[9px] rounded-[16px] border border-[#C8A26A]/18"
                />

                {/* Clean Header */}
                <div className="relative mb-7 flex items-center justify-between border-b border-[#E6CFA8]/45 pb-4">
                  <span className="text-[11px] font-semibold tracking-[0.2em] text-[#8C4757] uppercase">
                    {letter.dateLabel}
                  </span>
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#C8A26A]/65" aria-hidden="true" />
                  <span className="font-cute-hand text-xl font-bold text-[#B5546E]">
                    For Ramuu
                  </span>
                </div>

                {!isEditing ? (
                  <div className="relative">
                    <div className="mb-6">
                      <motion.h2
                        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.12 }}
                        className="font-cute-script -my-1 inline-block bg-gradient-to-r from-[#8C3650] via-[#C25E78] to-[#B07E3B] bg-clip-text py-1 pr-2 text-[1.9rem] leading-[1.35] text-transparent sm:text-[2.15rem]"
                      >
                        {letter.salutation}
                      </motion.h2>
                      <motion.div
                        aria-hidden="true"
                        initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.6, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        style={{ transformOrigin: 'left center' }}
                        className="mt-1.5 h-[1px] w-24 bg-gradient-to-r from-[#C8A26A]/70 to-transparent"
                      />
                    </div>

                    <div className="space-y-5 text-[#3D212B]">
                      {letter.paragraphs.map((paragraph, index) => (
                        <motion.p
                          key={index}
                          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.55,
                            delay: 0.22 + index * 0.14,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className={
                            index === 0
                              ? 'font-letter-body text-[1.04rem] leading-[1.88] sm:text-[1.13rem]'
                              : 'font-editorial text-[1.24rem] leading-[1.78] sm:text-[1.36rem]'
                          }
                        >
                          {renderStyledParagraph(paragraph, index === 0)}
                        </motion.p>
                      ))}
                    </div>

                    <motion.div
                      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.55,
                        delay: 0.26 + letter.paragraphs.length * 0.14,
                      }}
                      className="mt-9 flex flex-wrap items-end justify-between gap-4 border-t border-[#E6CFA8]/40 pt-6"
                    >
                      <div>
                        {letter.closing ? (
                          <p className="font-cute-hand text-[1.42rem] font-bold text-[#8C4757]">
                            {letter.closing}
                          </p>
                        ) : null}
                        <p className="mt-0.5 flex flex-wrap items-baseline gap-1.5">
                          <StyledSignature text={letter.signature} />
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={handleFoldEnvelope}
                          aria-label="Fold letter back into envelope"
                          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-medium text-[#6E4E59]/80 transition-colors hover:bg-[#F6DFE5]/55 hover:text-[#2D1820] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A26A]"
                        >
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Fold</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            soundEffects.playSoftTap();
                            setIsEditing(true);
                          }}
                          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[#8C4757]/80 transition-colors hover:bg-[#F6DFE5]/55 hover:text-[#8C4757] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A26A]"
                        >
                          <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit note</span>
                        </button>
                      </div>
                    </motion.div>
                  </div>
                ) : (
                  <div className="space-y-4 text-left">
                    <div>
                      <label
                        htmlFor="letter-salutation"
                        className="mb-1 block text-xs font-medium tracking-wider text-[#6E4E59] uppercase"
                      >
                        Greeting
                      </label>
                      <input
                        id="letter-salutation"
                        type="text"
                        value={draftSalutation}
                        onChange={(e) => setDraftSalutation(e.target.value)}
                        className="font-editorial w-full rounded-lg border border-[#C8A26A]/45 bg-[#FBF7F4] px-3.5 py-2.5 text-xl italic text-[#2D1820] focus:border-[#8C4757] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="letter-body"
                        className="mb-1 block text-xs font-medium tracking-wider text-[#6E4E59] uppercase"
                      >
                        Personal Message
                      </label>
                      <textarea
                        id="letter-body"
                        rows={5}
                        value={draftBody}
                        onChange={(e) => setDraftBody(e.target.value)}
                        className="font-editorial w-full resize-y rounded-lg border border-[#C8A26A]/45 bg-[#FBF7F4] px-3.5 py-2.5 text-lg leading-relaxed text-[#2D1820] focus:border-[#8C4757] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="letter-closing"
                          className="mb-1 block text-xs font-medium tracking-wider text-[#6E4E59] uppercase"
                        >
                          Closing
                        </label>
                        <input
                          id="letter-closing"
                          type="text"
                          value={draftClosing}
                          onChange={(e) => setDraftClosing(e.target.value)}
                          className="font-editorial w-full rounded-lg border border-[#C8A26A]/45 bg-[#FBF7F4] px-3.5 py-2 text-lg italic text-[#2D1820] focus:border-[#8C4757] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="letter-signature"
                          className="mb-1 block text-xs font-medium tracking-wider text-[#6E4E59] uppercase"
                        >
                          Signature
                        </label>
                        <input
                          id="letter-signature"
                          type="text"
                          value={draftSignature}
                          onChange={(e) => setDraftSignature(e.target.value)}
                          className="font-editorial w-full rounded-lg border border-[#C8A26A]/45 bg-[#FBF7F4] px-3.5 py-2 text-lg text-[#2D1820] focus:border-[#8C4757] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <button
                        type="button"
                        onClick={handleResetEdit}
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[#6E4E59] transition-colors hover:bg-[#F6DFE5]/60 hover:text-[#2D1820]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reset</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            soundEffects.playSoftTap();
                            setIsEditing(false);
                          }}
                          className="min-h-[44px] cursor-pointer rounded-full px-4 text-xs font-medium text-[#6E4E59] hover:bg-[#2D1820]/5"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveEdit}
                          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full bg-[#2D1820] px-5 text-xs font-medium text-[#FBF7F4] hover:bg-[#3E222D]"
                        >
                          <Check className="h-3.5 w-3.5 text-[#E6CFA8]" aria-hidden="true" />
                          <span>Save Note</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </article>

              {!isEditing && (
                <>
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.16 }}
                    className="mt-7 w-full"
                  >
                    <SurpriseGiftBox reducedMotion={reducedMotion} />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.24 }}
                    className="mt-7 flex justify-center pb-[env(safe-area-inset-bottom)]"
                  >
                    <PrimaryButton onClick={onContinue} variant="plum">
                      <span>{cta}</span>
                      <ArrowRight
                        className="h-4 w-4 text-[#E6CFA8] transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </PrimaryButton>
                  </motion.div>
                </>
              )}
            </motion.div>
          )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
