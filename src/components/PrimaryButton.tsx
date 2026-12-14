import type { ReactNode } from 'react';

interface PrimaryButtonProps {
  children: ReactNode;
  onClick: () => void;
  variant?: 'plum' | 'ivory' | 'gold-outline';
  className?: string;
}

export function PrimaryButton({
  children,
  onClick,
  variant = 'plum',
  className = '',
}: PrimaryButtonProps) {
  const variantStyles =
    variant === 'ivory'
      ? 'bg-[#FCF9F7] text-[#2D1820] border border-[#E6CFA8]/80 hover:bg-[#FFFFFF] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_14px_38px_rgba(24,12,18,0.28)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_18px_44px_rgba(244,196,207,0.24)]'
      : variant === 'gold-outline'
        ? 'bg-[#FFFDFB]/75 text-[#2D1820] border border-[#C8A26A]/70 backdrop-blur-xs hover:bg-[#F6DFE5]/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_10px_28px_rgba(140,71,87,0.08)]'
        : 'bg-gradient-to-b from-[#3E222D] to-[#2F1821] text-[#FCF8F6] border border-[#E6CFA8]/45 hover:from-[#4A2936] hover:to-[#371D27] shadow-[inset_0_1px_0_rgba(230,207,168,0.22),0_14px_34px_rgba(140,71,87,0.22)] hover:shadow-[inset_0_1px_0_rgba(230,207,168,0.3),0_18px_40px_rgba(140,71,87,0.28)]';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-3 overflow-hidden rounded-full px-8 py-3.5 text-sm font-medium tracking-[0.05em] transition-all duration-300 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A26A] focus-visible:ring-offset-2 ${variantStyles} ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#F3DEC0]/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
      />
      <span className="relative z-10 flex items-center gap-2.5">{children}</span>
    </button>
  );
}
