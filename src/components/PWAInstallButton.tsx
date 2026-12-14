import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { soundEffects } from '../utils/soundEffects';

interface PWAInstallButtonProps {
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstall: () => Promise<boolean>;
  isDarkTheme: boolean;
}

export function PWAInstallButton({
  isInstallable,
  isInstalled,
  isIOS,
  onInstall,
  isDarkTheme,
}: PWAInstallButtonProps) {
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const buttonClass = isDarkTheme
    ? 'border-[#E6CFA8]/30 bg-[#2A1520]/60 text-[#FBF7F4] hover:border-[#E6CFA8]/50 hover:bg-[#351A28]/80'
    : 'border-[#C8A26A]/35 bg-[#FFFDFB]/75 text-[#8C4757] shadow-[0_4px_14px_rgba(140,71,87,0.08)] hover:border-[#C8A26A]/55 hover:bg-[#FFFDFB]';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          soundEffects.playSoftTap();
          void onInstall();
        }}
        aria-label="Install Ramuu 2027 app"
        className={`flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium tracking-wide backdrop-blur-sm transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A26A] sm:min-h-[42px] sm:px-3.5 ${buttonClass}`}
      >
        <Download className="h-3.5 w-3.5 text-[#C8A26A]" aria-hidden="true" />
        <span>Install</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => {
            soundEffects.playSoftTap();
            setShowIOSGuide(true);
          }}
          aria-label="How to install on iPhone or iPad"
          className={`flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium tracking-wide backdrop-blur-sm transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A26A] sm:min-h-[42px] sm:px-3.5 ${buttonClass}`}
        >
          <Download className="h-3.5 w-3.5 text-[#C8A26A]" aria-hidden="true" />
          <span>Install</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#180C12]/55 p-5 backdrop-blur-xs"
          >
            <div className="relative w-full max-w-sm rounded-3xl border border-[#C8A26A]/45 bg-[#FFFDFB] p-6 text-center text-[#2D1820] shadow-[0_24px_60px_rgba(24,12,18,0.28)]">
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close install instructions"
                className="absolute top-3 right-3 flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full text-[#6E4E59] hover:bg-[#F6DFE5]/50 hover:text-[#2D1820]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8C4757] uppercase">
                Save For Offline
              </p>
              <h3 id="ios-install-title" className="font-editorial mt-2 text-2xl font-medium">
                Install Ramuu 2027
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#6E4E59]">
                1. Tap the <Share className="mx-0.5 inline h-4 w-4 text-[#8C4757]" aria-hidden="true" /> <strong>Share</strong> button in Safari.
                <br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full bg-[#2D1820] px-5 text-xs font-medium tracking-wide text-[#FCF8F6] hover:bg-[#3E222D]"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
