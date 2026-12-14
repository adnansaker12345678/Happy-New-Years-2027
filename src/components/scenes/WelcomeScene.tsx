import type { CSSProperties } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { ParticleCanvas } from '../ParticleCanvas';
import { RosePetalsLayer } from '../RosePetalsLayer';
import { PrimaryButton } from '../PrimaryButton';
import type { SurpriseContent } from '../../data/surpriseContent';
import cherryCanopyTopRight from '../../assets/images/cherry_canopy_topright_1797183795631.jpg';
import cherryCornerBottomRight from '../../assets/images/cherry_blossom_corner_br_1797184190077.jpg';

interface WelcomeSceneProps {
  content: SurpriseContent['welcome'];
  onOpen: () => void;
  reducedMotion: boolean;
}

interface DepthPetalSpec {
  id: string;
  startX: string;
  startY: string;
  driftX: number;
  driftY: number;
  size: number;
  opacity: number;
  softness: 'crisp' | 'soft' | 'bokeh';
  duration: number;
  delay: number;
  rotateFrom: number;
  rotateTo: number;
  layerClass: string;
}

const DEPTH_PETALS: DepthPetalSpec[] = [
  // Distant soft-focus petals behind the centerpiece for natural atmospheric depth
  {
    id: 'far-1',
    startX: '22%',
    startY: '16%',
    driftX: 120,
    driftY: 360,
    size: 10,
    opacity: 0.34,
    softness: 'soft',
    duration: 19,
    delay: 0,
    rotateFrom: -18,
    rotateTo: 36,
    layerClass: 'z-[2]',
  },
  {
    id: 'far-2',
    startX: '38%',
    startY: '10%',
    driftX: 85,
    driftY: 420,
    size: 9,
    opacity: 0.28,
    softness: 'soft',
    duration: 22,
    delay: 4.5,
    rotateFrom: 14,
    rotateTo: -42,
    layerClass: 'z-[2]',
  },
  {
    id: 'far-3',
    startX: '12%',
    startY: '26%',
    driftX: 150,
    driftY: 390,
    size: 11,
    opacity: 0.32,
    softness: 'soft',
    duration: 20,
    delay: 8.5,
    rotateFrom: -24,
    rotateTo: 28,
    layerClass: 'z-[2]',
  },
  // Larger, softly diffused near-foreground bokeh petals for shallow depth of field
  {
    id: 'near-1',
    startX: '18%',
    startY: '18%',
    driftX: 170,
    driftY: 480,
    size: 24,
    opacity: 0.24,
    softness: 'bokeh',
    duration: 15,
    delay: 1.8,
    rotateFrom: 10,
    rotateTo: -50,
    layerClass: 'z-[20]',
  },
  {
    id: 'near-2',
    startX: '76%',
    startY: '62%',
    driftX: -65,
    driftY: 260,
    size: 27,
    opacity: 0.2,
    softness: 'bokeh',
    duration: 16.5,
    delay: 6.2,
    rotateFrom: -22,
    rotateTo: 32,
    layerClass: 'z-[20]',
  },
  {
    id: 'near-3',
    startX: '28%',
    startY: '48%',
    driftX: 135,
    driftY: 330,
    size: 21,
    opacity: 0.22,
    softness: 'bokeh',
    duration: 14.5,
    delay: 10.4,
    rotateFrom: 25,
    rotateTo: -35,
    layerClass: 'z-[20]',
  },
  // Gentle drifting rose petals in the lower botanical footer area
  {
    id: 'lower-1',
    startX: '64%',
    startY: '72%',
    driftX: -95,
    driftY: 165,
    size: 13,
    opacity: 0.36,
    softness: 'crisp',
    duration: 15,
    delay: 2.2,
    rotateFrom: -14,
    rotateTo: 32,
    layerClass: 'z-[4]',
  },
  {
    id: 'lower-2',
    startX: '32%',
    startY: '76%',
    driftX: 80,
    driftY: 140,
    size: 16,
    opacity: 0.28,
    softness: 'soft',
    duration: 17,
    delay: 7.4,
    rotateFrom: 18,
    rotateTo: -26,
    layerClass: 'z-[4]',
  },
];

export function WelcomeScene({ content, onOpen, reducedMotion }: WelcomeSceneProps) {
  return (
    <section
      aria-label="Welcome"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#FCF8F6] px-7 py-24 text-center sm:px-10"
    >
      {/* Cached static botanical background & radial lighting (zero per-frame blur recomputation) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] isolate overflow-hidden transform-gpu"
      >
        {/* Layered silk blush & champagne radial luminescence */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 34%, rgba(246, 223, 229, 0.88) 0%, rgba(250, 237, 240, 0.68) 42%, rgba(252, 248, 246, 0.96) 76%, #FCF8F6 100%)',
          }}
        />
        <div
          className="absolute top-1/3 left-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 sm:h-[740px] sm:w-[740px]"
          style={{
            background:
              'radial-gradient(circle, rgba(242, 201, 212, 0.28) 0%, rgba(242, 201, 212, 0.12) 42%, transparent 72%)',
          }}
        />
        <div
          className="absolute bottom-1/4 left-1/2 h-[400px] w-[400px] -translate-x-1/2 sm:h-[540px] sm:w-[540px]"
          style={{
            background:
              'radial-gradient(circle, rgba(230, 207, 168, 0.22) 0%, rgba(230, 207, 168, 0.08) 42%, transparent 72%)',
          }}
        />

        {/* Photorealistic Cherry Blossom canopy entering naturally from upper-left corner */}
        <div
          className="absolute -top-2 -left-2 w-[420px] select-none opacity-90 sm:w-[640px] md:w-[800px] lg:w-[960px] xl:w-[1080px]"
          style={{
            maskImage:
              'radial-gradient(ellipse 92% 86% at 14% 14%, black 44%, rgba(0, 0, 0, 0.6) 70%, transparent 96%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 92% 86% at 14% 14%, black 44%, rgba(0, 0, 0, 0.6) 70%, transparent 96%)',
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

        {/* Soft Romantic Botanical Footer: subtle botanical shadows, floral lighting & bottom-right cherry blossoms */}
        <div
          className="absolute inset-x-0 bottom-0 h-[36%]"
          style={{
            background:
              'linear-gradient(to top, rgba(246, 223, 229, 0.34) 0%, rgba(250, 237, 240, 0.14) 55%, transparent 100%)',
          }}
        />

        {/* Subtle, low-opacity botanical shadows near the bottom-left edge */}
        <div
          className="absolute -bottom-24 -left-24 h-[400px] w-[480px] sm:h-[500px] sm:w-[640px]"
          style={{
            transform: 'rotate(-14deg)',
            background:
              'radial-gradient(ellipse, rgba(181, 104, 120, 0.05) 0%, rgba(181, 104, 120, 0.02) 45%, transparent 72%)',
          }}
        />
        <svg
          viewBox="0 0 320 220"
          fill="none"
          className="absolute -bottom-4 -left-4 w-[210px] opacity-[0.042] sm:w-[300px] md:w-[340px]"
        >
          <defs>
            <filter id="botanicalShadowSoft" x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
          </defs>
          <g filter="url(#botanicalShadowSoft)">
            <path
              d="M-10,215 C38,182 88,154 148,136 C192,123 232,118 268,116"
              stroke="#5E3743"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M62,168 C84,132 106,104 134,82"
              stroke="#5E3743"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <ellipse cx="144" cy="78" rx="18" ry="11" transform="rotate(-24 144 78)" fill="#5E3743" />
            <ellipse cx="182" cy="116" rx="22" ry="13" transform="rotate(14 182 116)" fill="#5E3743" />
            <ellipse cx="234" cy="112" rx="19" ry="12" transform="rotate(-12 234 112)" fill="#5E3743" />
            <ellipse cx="110" cy="128" rx="20" ry="12" transform="rotate(-32 110 128)" fill="#5E3743" />
            <ellipse cx="272" cy="118" rx="15" ry="10" transform="rotate(18 272 118)" fill="#5E3743" />
          </g>
        </svg>

        {/* Soft floral lighting pools in the lower area */}
        <div
          className="absolute bottom-[2%] left-[8%] h-[320px] w-[380px] sm:h-[400px] sm:w-[480px]"
          style={{
            background:
              'radial-gradient(ellipse, rgba(246, 223, 229, 0.4) 0%, rgba(246, 223, 229, 0.14) 45%, transparent 72%)',
          }}
        />
        <div
          className="absolute bottom-0 right-[4%] h-[340px] w-[420px] sm:h-[420px] sm:w-[520px]"
          style={{
            background:
              'radial-gradient(ellipse, rgba(246, 223, 229, 0.45) 0%, rgba(246, 223, 229, 0.16) 45%, transparent 72%)',
          }}
        />
        <div
          className="absolute bottom-[1%] right-[12%] h-[280px] w-[340px] sm:h-[340px] sm:w-[440px]"
          style={{
            background:
              'radial-gradient(ellipse, rgba(230, 207, 168, 0.22) 0%, rgba(230, 207, 168, 0.08) 45%, transparent 72%)',
          }}
        />

        {/* Delicate, partially visible pink cherry blossom floral arrangement in the bottom-right corner */}
        <div
          className="absolute -right-2 -bottom-2 w-[235px] select-none opacity-84 sm:w-[350px] md:w-[430px] lg:w-[490px]"
          style={{
            maskImage:
              'radial-gradient(ellipse 88% 84% at 86% 86%, black 42%, rgba(0, 0, 0, 0.55) 70%, transparent 96%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 88% 84% at 86% 86%, black 42%, rgba(0, 0, 0, 0.55) 70%, transparent 96%)',
          }}
        >
          <img
            src={cherryCornerBottomRight}
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            className="h-auto w-full object-contain object-right-bottom mix-blend-multiply"
          />
        </div>
      </div>

      {/* Depth-varied soft-focus background & near-foreground rose petals (pure GPU compositor animation) */}
      {!reducedMotion &&
        DEPTH_PETALS.map((petal) => {
          const petalStyle: CSSProperties & Record<string, string | number> = {
            left: petal.startX,
            top: petal.startY,
            '--drift-x': `${petal.driftX}px`,
            '--drift-y': `${petal.driftY}px`,
            '--rot-from': `${petal.rotateFrom}deg`,
            '--rot-mid': `${petal.rotateFrom + 18}deg`,
            '--rot-to': `${petal.rotateTo}deg`,
            '--petal-opacity': petal.opacity,
            '--petal-duration': `${petal.duration}s`,
            '--petal-delay': `${petal.delay}s`,
          };

          const gradId = `depthPetalGrad-${petal.id}`;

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
              {petal.softness !== 'crisp' && (
                <defs>
                  <radialGradient id={gradId} cx="50%" cy="50%" r="55%">
                    <stop
                      offset="0%"
                      stopColor="#F3B8C8"
                      stopOpacity={petal.softness === 'bokeh' ? '0.88' : '0.96'}
                    />
                    <stop
                      offset="62%"
                      stopColor="#F3B8C8"
                      stopOpacity={petal.softness === 'bokeh' ? '0.52' : '0.78'}
                    />
                    <stop offset="100%" stopColor="#F3B8C8" stopOpacity="0" />
                  </radialGradient>
                </defs>
              )}
              <path
                d="M12 21C5.5 18.5 3.5 9.5 8 4.8C9.8 2.9 11.4 4.2 12 5.6C12.6 4.2 14.2 2.9 16 4.8C20.5 9.5 18.5 18.5 12 21Z"
                fill={petal.softness === 'crisp' ? '#F3B8C8' : `url(#${gradId})`}
              />
            </svg>
          );
        })}

      <ParticleCanvas variant="welcome" reducedMotion={reducedMotion} />
      <RosePetalsLayer density="whisper" reducedMotion={reducedMotion} />

      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-auto flex max-w-xl flex-col items-center"
      >
        {/* Minimalist calligraphic monogram & champagne starlight crest */}
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="relative mb-5 flex items-center justify-center gap-3.5"
          aria-hidden="true"
        >
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#C8A26A]/70" />

          <svg
            width="10"
            height="10"
            viewBox="0 0 12 12"
            fill="none"
            className={`text-[#C8A26A] ${!reducedMotion ? 'animate-crest-star' : 'opacity-85'}`}
          >
            <path d="M6 0L7.2 4.8L12 6L7.2 7.2L6 12L4.8 7.2L0 6L4.8 4.8L6 0Z" fill="currentColor" />
          </svg>

          <div className="relative flex items-center justify-center">
            <span
              className="pointer-events-none absolute h-20 w-20 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(232, 180, 190, 0.42) 0%, rgba(232, 180, 190, 0.14) 50%, transparent 75%)',
              }}
            />
            <span className="pointer-events-none absolute h-9 w-9 rounded-full border border-[#C8A26A]/25" />
            <span className="font-calligraphy relative -my-2 inline-block bg-gradient-to-br from-[#7D3548] via-[#B56878] to-[#B08346] bg-clip-text px-2.5 py-2 text-[2.65rem] leading-[1.35] text-transparent sm:text-[2.95rem]">
              R
            </span>
          </div>

          <svg
            width="10"
            height="10"
            viewBox="0 0 12 12"
            fill="none"
            style={!reducedMotion ? { animationDelay: '1.7s' } : undefined}
            className={`text-[#C8A26A] ${!reducedMotion ? 'animate-crest-star' : 'opacity-85'}`}
          >
            <path d="M6 0L7.2 4.8L12 6L7.2 7.2L6 12L4.8 7.2L0 6L4.8 4.8L6 0Z" fill="currentColor" />
          </svg>

          <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#C8A26A]/70" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-5 text-xs font-medium tracking-[0.22em] text-[#8C4757] uppercase"
        >
          {content.eyebrow}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: reducedMotion ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="font-editorial text-balance text-[clamp(2.45rem,6.8vw,4.45rem)] leading-[1.08] font-normal tracking-tight text-[#2D1820]"
        >
          {content.headline.replace(/\s+Ramuu$/, '')}{' '}
          <em className="bg-gradient-to-r from-[#8C4757] via-[#B56878] to-[#9E733B] bg-clip-text pr-1 italic text-transparent">
            Ramuu
          </em>
        </motion.h1>

        {/* Champagne hairline divider with centered diamond */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.65, delay: 0.42 }}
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
          transition={{ duration: 0.65, delay: 0.52 }}
          className="font-editorial max-w-md text-balance text-xl italic leading-relaxed text-[#6E4E59] sm:text-2xl"
        >
          {content.subline}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: reducedMotion ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.68 }}
          className="mt-10"
        >
          <PrimaryButton onClick={onOpen} variant="plum">
            <span>{content.cta}</span>
            <ArrowRight
              className="h-4 w-4 text-[#E6CFA8] transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </PrimaryButton>
        </motion.div>
      </motion.div>

      {/* Small, delicate centered botanical footer caption */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: reducedMotion ? 0.1 : 0.85 }}
        className="font-editorial pointer-events-none absolute inset-x-0 bottom-7 z-[5] px-8 pb-[env(safe-area-inset-bottom)] text-center text-xs italic tracking-[0.06em] text-[#6E4E59]/75 select-none sm:bottom-9 sm:text-[13px]"
      >
        Made with love, for Ramuu.
      </motion.p>
    </section>
  );
}
