import { motion } from 'motion/react';

interface EditorialFrameProps {
  isDark?: boolean;
}

export function EditorialFrame({ isDark = false }: EditorialFrameProps) {
  const borderClass = isDark ? 'border-[#E6CFA8]/18' : 'border-[#C8A26A]/26';
  const innerBorderClass = isDark ? 'border-[#E6CFA8]/8' : 'border-[#C8A26A]/12';
  const cornerColor = isDark ? '#E6CFA8' : '#C8A26A';
  const cornerOpacity = isDark ? '0.48' : '0.58';

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.9 }}
      className="pointer-events-none fixed inset-3 z-40 sm:inset-5"
    >
      <div className={`relative h-full w-full rounded-[22px] border transition-colors duration-700 ${borderClass}`}>
        {/* Subtle inner stationery hairline */}
        <div
          className={`pointer-events-none absolute inset-[5px] rounded-[17px] border transition-colors duration-700 ${innerBorderClass}`}
        />

        {/* Top-left corner ornament */}
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          className="absolute -top-px -left-px"
          style={{ color: cornerColor, opacity: cornerOpacity }}
        >
          <path d="M1 22V7C1 3.68629 3.68629 1 7 1H22" stroke="currentColor" strokeWidth="1" />
          <path d="M6.5 4.5L8 6.5L6.5 8.5L5 6.5L6.5 4.5Z" fill="currentColor" />
          <circle cx="11.5" cy="5.5" r="0.9" fill="currentColor" fillOpacity="0.65" />
          <circle cx="5.5" cy="11.5" r="0.9" fill="currentColor" fillOpacity="0.65" />
        </svg>

        {/* Top-right corner ornament */}
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          className="absolute -top-px -right-px"
          style={{ color: cornerColor, opacity: cornerOpacity }}
        >
          <path d="M23 22V7C23 3.68629 20.3137 1 17 1H2" stroke="currentColor" strokeWidth="1" />
          <path d="M17.5 4.5L19 6.5L17.5 8.5L16 6.5L17.5 4.5Z" fill="currentColor" />
          <circle cx="12.5" cy="5.5" r="0.9" fill="currentColor" fillOpacity="0.65" />
          <circle cx="18.5" cy="11.5" r="0.9" fill="currentColor" fillOpacity="0.65" />
        </svg>

        {/* Bottom-left corner ornament */}
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          className="absolute -bottom-px -left-px"
          style={{ color: cornerColor, opacity: cornerOpacity }}
        >
          <path d="M1 2V17C1 20.3137 3.68629 23 7 23H22" stroke="currentColor" strokeWidth="1" />
          <path d="M6.5 15.5L8 17.5L6.5 19.5L5 17.5L6.5 15.5Z" fill="currentColor" />
          <circle cx="11.5" cy="18.5" r="0.9" fill="currentColor" fillOpacity="0.65" />
          <circle cx="5.5" cy="12.5" r="0.9" fill="currentColor" fillOpacity="0.65" />
        </svg>

        {/* Bottom-right corner ornament */}
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          className="absolute -bottom-px -right-px"
          style={{ color: cornerColor, opacity: cornerOpacity }}
        >
          <path d="M23 2V17C23 20.3137 20.3137 23 17 23H2" stroke="currentColor" strokeWidth="1" />
          <path d="M17.5 15.5L19 17.5L17.5 19.5L16 17.5L17.5 15.5Z" fill="currentColor" />
          <circle cx="12.5" cy="18.5" r="0.9" fill="currentColor" fillOpacity="0.65" />
          <circle cx="18.5" cy="12.5" r="0.9" fill="currentColor" fillOpacity="0.65" />
        </svg>
      </div>
    </motion.div>
  );
}
