import { Volume2, VolumeX } from 'lucide-react';

export type SceneId = 'welcome' | 'reveal' | 'letter' | 'final';

const SCENE_ORDER: SceneId[] = ['welcome', 'reveal', 'letter', 'final'];

interface TopBarProps {
  currentScene: SceneId;
  onSelectScene: (scene: SceneId) => void;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  isDarkTheme: boolean;
}

export function TopBar({
  currentScene,
  onSelectScene,
  isMusicPlaying,
  onToggleMusic,
  isDarkTheme,
}: TopBarProps) {
  const currentIndex = SCENE_ORDER.indexOf(currentScene);

  return (
    <header className="fixed top-7 left-7 right-7 z-30 flex items-center justify-between pt-[env(safe-area-inset-top)] sm:top-9 sm:left-9 sm:right-9">
      {/* Subtle 4-step editorial chapter lines */}
      <nav aria-label="Surprise chapters" className="flex items-center gap-1 sm:gap-1.5">
        {SCENE_ORDER.map((scene, idx) => {
          const isActive = idx === currentIndex;
          const isVisited = idx <= currentIndex;
          return (
            <button
              key={scene}
              type="button"
              onClick={() => onSelectScene(scene)}
              aria-label={`Chapter ${idx + 1} of 4`}
              aria-current={isActive ? 'step' : undefined}
              className="group flex min-h-[40px] min-w-[32px] cursor-pointer items-center justify-center rounded-sm px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A26A] sm:min-h-[42px] sm:min-w-[38px]"
            >
              <span
                className={`block h-[2.5px] rounded-full transition-all duration-300 ${
                  isActive
                    ? isDarkTheme
                      ? 'w-6 bg-[#E6CFA8] shadow-[0_0_10px_rgba(230,207,168,0.45)] sm:w-7'
                      : 'w-6 bg-[#8C4757] shadow-[0_1px_6px_rgba(140,71,87,0.22)] sm:w-7'
                    : isVisited
                      ? isDarkTheme
                        ? 'w-3.5 bg-[#E6CFA8]/45 group-hover:bg-[#E6CFA8]/80 sm:w-4'
                        : 'w-3.5 bg-[#B56878]/45 group-hover:bg-[#8C4757]/75 sm:w-4'
                      : isDarkTheme
                        ? 'w-2.5 bg-white/20 group-hover:bg-white/40 sm:w-3'
                        : 'w-2.5 bg-[#2D1820]/15 group-hover:bg-[#2D1820]/35 sm:w-3'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Ambient Music control */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onToggleMusic}
          aria-pressed={isMusicPlaying}
          aria-label={isMusicPlaying ? 'Mute ambient music' : 'Play ambient music'}
          className={`flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium tracking-wide backdrop-blur-sm transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A26A] sm:min-h-[42px] sm:gap-2 sm:px-3.5 ${
            isDarkTheme
              ? isMusicPlaying
                ? 'border-[#E6CFA8]/35 bg-[#2A1520]/65 text-[#FBF7F4] hover:bg-[#351A28]/80'
                : 'border-white/10 bg-white/5 text-[#FBF7F4]/80 hover:border-white/20 hover:bg-white/10 hover:text-[#FBF7F4]'
              : isMusicPlaying
                ? 'border-[#C8A26A]/45 bg-[#FFFDFB]/80 text-[#8C4757] shadow-[0_4px_14px_rgba(140,71,87,0.08)] hover:bg-[#FFFDFB]'
                : 'border-[#C8A26A]/20 bg-[#FFFDFB]/50 text-[#6E4E59] hover:border-[#C8A26A]/40 hover:bg-[#FFFDFB]/85 hover:text-[#2D1820]'
          }`}
        >
          {isMusicPlaying ? (
            <Volume2 className="h-4 w-4 text-[#C8A26A]" aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4 opacity-70" aria-hidden="true" />
          )}
          <span>{isMusicPlaying ? 'Music On' : 'Music Off'}</span>
        </button>
      </div>
    </header>
  );
}
