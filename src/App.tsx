import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  SURPRISE_CONTENT,
  loadSavedLetter,
  resetSavedLetter,
  saveCustomLetter,
  type LetterContent,
} from './data/surpriseContent';
import { useReducedMotion } from './hooks/useReducedMotion';
import { usePWA } from './hooks/usePWA';
import { ambientMusic } from './utils/ambientMusic';
import { soundEffects } from './utils/soundEffects';
import { TopBar, type SceneId } from './components/TopBar';
import { EditorialFrame } from './components/EditorialFrame';
import { GoldenGlitterLayer } from './components/GoldenGlitterLayer';
import { PWAStatusIndicator } from './components/PWAStatusIndicator';
import { WelcomeScene } from './components/scenes/WelcomeScene';
import { RevealScene } from './components/scenes/RevealScene';
import { LetterScene } from './components/scenes/LetterScene';
import { FinalScene } from './components/scenes/FinalScene';

export default function App() {
  const reducedMotion = useReducedMotion();
  const pwa = usePWA();
  const [scene, setScene] = useState<SceneId>('welcome');
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [letter, setLetter] = useState<LetterContent>(() => loadSavedLetter());

  useEffect(() => {
    const sceneTitles: Record<SceneId, string> = {
      welcome: 'A Little Surprise For Ramuu · 2027',
      reveal: 'Happy New Year 2027, Ramuu!',
      letter: 'A Little Letter For Ramuu · 2027',
      final: "Here's to You & 2027, My Ramuu",
    };
    document.title = sceneTitles[scene];

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', scene === 'reveal' ? '#180C12' : '#FCF8F6');
    }
  }, [scene]);

  useEffect(() => {
    return () => {
      ambientMusic.stop();
    };
  }, []);

  const handleToggleMusic = async () => {
    soundEffects.playSoftTap();
    const playing = await ambientMusic.toggle();
    setIsMusicPlaying(playing);
  };

  const handleUpdateLetter = (updated: LetterContent) => {
    setLetter(updated);
    saveCustomLetter(updated);
  };

  const handleResetLetter = () => {
    const original = resetSavedLetter();
    setLetter(original);
  };

  const handleReplay = () => {
    soundEffects.playReplayChime();
    setIsEnvelopeOpen(false);
    setScene('welcome');
  };

  const isDarkTheme = scene === 'reveal';

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`relative min-h-[100dvh] w-full overflow-x-hidden transition-colors duration-700 ${
          isDarkTheme ? 'bg-[#180C12]' : 'bg-[#FBF7F4]'
        }`}
      >
        <EditorialFrame isDark={isDarkTheme} />
        <AnimatePresence>
          {scene === 'reveal' && (
            <motion.div
              key="golden-glitter-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0.2 : 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none fixed inset-0 z-[60]"
            >
              <GoldenGlitterLayer reducedMotion={reducedMotion} />
            </motion.div>
          )}
        </AnimatePresence>
        <TopBar
          currentScene={scene}
          onSelectScene={(target) => {
            soundEffects.playSoftTap();
            if (target !== 'letter') {
              setIsEnvelopeOpen(false);
            }
            if (target === 'final') {
              soundEffects.playCelebrationChord();
            }
            setScene(target);
          }}
          isMusicPlaying={isMusicPlaying}
          onToggleMusic={handleToggleMusic}
          isDarkTheme={isDarkTheme}
        />

        <PWAStatusIndicator
          isOnline={pwa.isOnline}
          justCameOnline={pwa.justCameOnline}
          isOfflineReady={pwa.isOfflineReady}
          needRefresh={pwa.needRefresh}
          onApplyUpdate={() => void pwa.applyUpdate()}
          onDismissUpdate={pwa.dismissUpdate}
          isDarkTheme={isDarkTheme}
        />

        <main className="relative min-h-[100dvh] w-full">
          <AnimatePresence mode="wait">
            {scene === 'welcome' && (
              <motion.div
                key="welcome"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reducedMotion ? 0.2 : 0.65, ease: [0.22, 1, 0.36, 1] }}
              >
                <WelcomeScene
                  content={SURPRISE_CONTENT.welcome}
                  onOpen={() => {
                    soundEffects.playButtonAdvance();
                    setScene('reveal');
                  }}
                  reducedMotion={reducedMotion}
                />
              </motion.div>
            )}

            {scene === 'reveal' && (
              <motion.div
                key="reveal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reducedMotion ? 0.2 : 0.75, ease: [0.22, 1, 0.36, 1] }}
              >
                <RevealScene
                  content={SURPRISE_CONTENT.reveal}
                  onContinue={() => {
                    soundEffects.playButtonAdvance();
                    setScene('letter');
                  }}
                  reducedMotion={reducedMotion}
                />
              </motion.div>
            )}

            {scene === 'letter' && (
              <motion.div
                key="letter"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reducedMotion ? 0.2 : 0.65, ease: [0.22, 1, 0.36, 1] }}
              >
                <LetterScene
                  eyebrow={SURPRISE_CONTENT.letter.eyebrow}
                  closedHint={SURPRISE_CONTENT.letter.closedHint}
                  cta={SURPRISE_CONTENT.letter.cta}
                  letter={letter}
                  onUpdateLetter={handleUpdateLetter}
                  onResetLetter={handleResetLetter}
                  onContinue={() => {
                    soundEffects.playCelebrationChord();
                    setScene('final');
                  }}
                  reducedMotion={reducedMotion}
                  isOpen={isEnvelopeOpen}
                  onOpenChange={setIsEnvelopeOpen}
                />
              </motion.div>
            )}

            {scene === 'final' && (
              <motion.div
                key="final"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reducedMotion ? 0.2 : 0.6, ease: 'easeInOut' }}
              >
                <FinalScene
                  content={SURPRISE_CONTENT.final}
                  onReplay={handleReplay}
                  reducedMotion={reducedMotion}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </MotionConfig>
  );
}
