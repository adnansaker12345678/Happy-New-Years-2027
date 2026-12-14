import canopyImg from '../assets/images/cherry_blossom_canopy_1797183355637.jpg';

interface CherryBlossomTreeProps {
  reducedMotion: boolean;
}

interface DriftingPetalSpec {
  id: string;
  left: string;
  top: string;
  size: number;
  delay: number;
  duration: number;
  blur?: string;
}

const CANOPY_PETALS: DriftingPetalSpec[] = [
  { id: 'cp-1', left: '16%', top: '18%', size: 13, delay: 0.6, duration: 13.5 },
  { id: 'cp-2', left: '34%', top: '12%', size: 11, delay: 3.4, duration: 15.2, blur: 'blur-[0.4px]' },
  { id: 'cp-3', left: '58%', top: '10%', size: 14, delay: 6.1, duration: 14.0 },
  { id: 'cp-4', left: '78%', top: '14%', size: 12, delay: 8.8, duration: 16.4, blur: 'blur-[0.6px]' },
  { id: 'cp-5', left: '24%', top: '26%', size: 15, delay: 11.2, duration: 14.8, blur: 'blur-[1px]' },
  { id: 'cp-6', left: '46%', top: '16%', size: 11, delay: 13.8, duration: 15.6 },
];

export function CherryBlossomTree({ reducedMotion }: CherryBlossomTreeProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] overflow-hidden select-none"
    >
      {/* Photorealistic Cherry Blossom Canopy entering from upper-left & spreading across the top */}
      <img
        src={canopyImg}
        alt=""
        referrerPolicy="no-referrer"
        decoding="async"
        className={`h-full w-full object-cover object-[18%_top] opacity-85 sm:object-left-top sm:opacity-92 ${
          reducedMotion ? 'scale-[1.01]' : 'canopy-breeze'
        }`}
      />

      {/* Soft blush-ivory atmospheric haze keeping the center bright & text 100% crisp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 74% 58% at 52% 55%, rgba(252, 248, 246, 0.86) 0%, rgba(250, 237, 240, 0.54) 50%, rgba(252, 248, 246, 0.04) 86%, transparent 100%)',
        }}
      />

      {/* Subtle bottom-to-center ivory fade so lower viewport blends seamlessly */}
      <div
        className="absolute inset-x-0 bottom-0 h-[42%]"
        style={{
          background:
            'linear-gradient(to top, rgba(252, 248, 246, 0.94) 0%, rgba(252, 248, 246, 0.58) 44%, transparent 100%)',
        }}
      />

      {/* Gentle corner mist keeping TopBar chapter indicators delicately legible over left branches */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 0% 0%, rgba(252, 248, 246, 0.34) 0%, transparent 24%)',
        }}
      />

      {/* Warm champagne-blush bokeh sunlight shimmer filtering through top canopy */}
      <div
        className={`absolute -top-12 left-[28%] h-[260px] w-[420px] rounded-full bg-[#FCE4EA]/45 blur-[85px] sm:h-[320px] sm:w-[560px] ${
          reducedMotion ? 'opacity-40' : 'canopy-sunlight'
        }`}
      />

      {/* Sparse soft-focus blossoms/petals drifting slowly down from upper canopy */}
      {!reducedMotion &&
        CANOPY_PETALS.map((petal) => (
          <svg
            key={petal.id}
            width={petal.size}
            height={petal.size}
            viewBox="0 0 24 24"
            fill="none"
            style={{
              left: petal.left,
              top: petal.top,
              animationDelay: `${petal.delay}s`,
              animationDuration: `${petal.duration}s`,
            }}
            className={`canopy-petal-fall absolute ${petal.blur ?? ''}`}
          >
            <path
              d="M12 21C5.5 18.5 3.5 9.5 8 4.8C9.8 2.9 11.4 4.2 12 5.6C12.6 4.2 14.2 2.9 16 4.8C20.5 9.5 18.5 18.5 12 21Z"
              fill={`url(#driftingPetalGrad-${petal.id})`}
              fillOpacity="0.88"
            />
            <defs>
              <radialGradient id={`driftingPetalGrad-${petal.id}`} cx="50%" cy="68%" r="68%">
                <stop offset="0%" stopColor="#FFF7F9" />
                <stop offset="55%" stopColor="#F8CEDB" />
                <stop offset="100%" stopColor="#E69BB0" />
              </radialGradient>
            </defs>
          </svg>
        ))}
    </div>
  );
}
