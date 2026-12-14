import { useCallback, useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

async function verifyPrecacheReady(): Promise<boolean> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator) || !('caches' in window)) {
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    if (!registration.active || registration.active.state !== 'activated') {
      return false;
    }

    const cacheKeys = await caches.keys();
    if (cacheKeys.length === 0) return false;

    const cachedPaths = new Set<string>();
    for (const key of cacheKeys) {
      const cache = await caches.open(key);
      const requests = await cache.keys();
      for (const req of requests) {
        try {
          const url = new URL(req.url);
          cachedPaths.add(url.pathname);
        } catch {
          // Ignore malformed cache URLs
        }
      }
    }

    const hasOfflinePage = cachedPaths.has('/offline.html');
    const hasPrecacheBucket = cacheKeys.some((k) => k.startsWith('workbox-precache'));
    const hasAppShell = cachedPaths.has('/index.html') || cachedPaths.has('/');

    if (hasPrecacheBucket) {
      // Production Workbox precache: require app shell, offline page, and at least one JS & CSS asset
      const hasJs = Array.from(cachedPaths).some((p) => p.endsWith('.js'));
      const hasCss = Array.from(cachedPaths).some((p) => p.endsWith('.css'));
      return hasAppShell && hasOfflinePage && hasJs && hasCss;
    }

    // Dev fallback: require active controller and cached offline page
    return Boolean(navigator.serviceWorker.controller) && hasOfflinePage;
  } catch {
    return false;
  }
}

export function usePWA() {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [justCameOnline, setJustCameOnline] = useState(false);
  const [isOfflineReady, setIsOfflineReady] = useState(false);
  const [needRefresh, setNeedRefresh] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true
    );
  });
  const [isIOS] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase());
  });

  const updateSWRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);
  const wasOfflineRef = useRef(!isOnline);

  const recheckCache = useCallback(async () => {
    const ready = await verifyPrecacheReady();
    if (ready) {
      setIsOfflineReady(true);
    }
  }, []);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (wasOfflineRef.current) {
        setJustCameOnline(true);
        window.setTimeout(() => setJustCameOnline(false), 3200);
      }
      wasOfflineRef.current = false;
    };

    const handleOffline = () => {
      wasOfflineRef.current = true;
      setIsOnline(false);
      setJustCameOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayChange = (e: MediaQueryListEvent) => {
      if (e.matches) setIsInstalled(true);
    };

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    mediaQuery.addEventListener('change', handleDisplayChange);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      mediaQuery.removeEventListener('change', handleDisplayChange);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    if (import.meta.env.DEV) return;

    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        setNeedRefresh(true);
      },
      onOfflineReady() {
        void recheckCache();
      },
      onRegisteredSW(_swUrl, registration) {
        void recheckCache();
        if (registration) {
          // Check periodically for updates while online without interrupting current session
          window.setInterval(() => {
            if (navigator.onLine) {
              void registration.update();
            }
          }, 60 * 60 * 1000);
        }
      },
      onRegisterError() {
        // Ignore SW registration errors in unsupported/preview environments
      },
    });

    updateSWRef.current = updateSW;
    void recheckCache();

    const handleControllerChange = () => {
      void recheckCache();
    };
    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
    };
  }, [recheckCache]);

  const installApp = useCallback(async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  const applyUpdate = useCallback(async () => {
    if (updateSWRef.current) {
      await updateSWRef.current(true);
      setNeedRefresh(false);
    } else {
      window.location.reload();
    }
  }, []);

  return {
    isOnline,
    justCameOnline,
    isOfflineReady,
    needRefresh,
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    installApp,
    applyUpdate,
    dismissUpdate: () => setNeedRefresh(false),
  };
}
