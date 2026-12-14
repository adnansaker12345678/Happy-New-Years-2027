import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw } from 'lucide-react';

interface PWAStatusIndicatorProps {
  isOnline: boolean;
  justCameOnline: boolean;
  isOfflineReady: boolean;
  needRefresh: boolean;
  onApplyUpdate: () => void;
  onDismissUpdate: () => void;
  isDarkTheme: boolean;
}

export function PWAStatusIndicator({
  needRefresh,
  onApplyUpdate,
  onDismissUpdate,
  isDarkTheme,
}: PWAStatusIndicatorProps) {
  if (!needRefresh) {
    return null;
  }

  const pillSurface = isDarkTheme
    ? 'border-[#E6CFA8]/25 bg-[#23111A]/82 text-[#F3DEC0]'
    : 'border-[#C8A26A]/35 bg-[#FFFDFB]/85 text-[#6E4E59] shadow-[0_6px_20px_rgba(140,71,87,0.08)]';

  return (
    <div className="pointer-events-none fixed bottom-6 left-6 right-6 z-30 flex flex-col items-center gap-2 pb-[env(safe-area-inset-bottom)] sm:bottom-8">
      {/* Safe update prompt when a new cached version is waiting */}
      <AnimatePresence>
        {needRefresh && (
          <motion.div
            key="pwa-update-banner"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.25 }}
            className={`pointer-events-auto flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 text-xs backdrop-blur-md ${pillSurface}`}
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#C8A26A]" aria-hidden="true" />
            <span className="font-medium">Update ready</span>
            <button
              type="button"
              onClick={onApplyUpdate}
              className="min-h-[32px] cursor-pointer rounded-full bg-[#8C4757] px-3 text-[11px] font-medium text-[#FCF8F6] transition-colors hover:bg-[#7A3B4A]"
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={onDismissUpdate}
              className="min-h-[32px] cursor-pointer px-1.5 text-[11px] opacity-70 hover:opacity-100"
            >
              Later
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
