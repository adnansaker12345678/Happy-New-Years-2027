import { cacheNames, clientsClaim } from 'workbox-core';
import {
  cleanupOutdatedCaches,
  matchPrecache,
  precacheAndRoute,
} from 'workbox-precaching';
import { registerRoute, setCatchHandler } from 'workbox-routing';
import { CacheFirst, StaleWhileRevalidate } from 'workbox-strategies';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { ExpirationPlugin } from 'workbox-expiration';

const CACHE_VERSION = 'v1';
const RUNTIME_STATIC_CACHE = `ramuu-static-${CACHE_VERSION}`;
const RUNTIME_PAGE_CACHE = `ramuu-pages-${CACHE_VERSION}`;
const OFFLINE_URL = '/offline.html';

interface PrecacheEntry {
  url: string;
  revision: string | null;
}

declare global {
  interface Window {
    __WB_MANIFEST?: Array<PrecacheEntry | string>;
  }
}

interface SWScope {
  location: Location;
  skipWaiting: () => Promise<void>;
  addEventListener: (
    type: string,
    listener: (event: any) => void
  ) => void;
}

const swSelf = self as unknown as SWScope;

// Clean up outdated Workbox precaches automatically on version bump
cleanupOutdatedCaches();

// Precache every bundled JS, CSS, HTML, local font (.woff2), icon, and image asset
const manifestEntries = self.__WB_MANIFEST || [];
precacheAndRoute(manifestEntries);

// Ensure offline fallback is also warmed when running in minimal dev manifest
swSelf.addEventListener('install', (event: any) => {
  if (manifestEntries.length > 0) return;

  event.waitUntil(
    caches.open(RUNTIME_PAGE_CACHE).then(async (cache) => {
      try {
        await cache.addAll([OFFLINE_URL]);
      } catch {
        // Ignore if offline during dev
      }
    })
  );
});

// Safe version cleanup on activate without breaking existing tabs until reload
swSelf.addEventListener('activate', (event: any) => {
  const allowedRuntimeCaches = new Set([
    cacheNames.precache,
    RUNTIME_STATIC_CACHE,
    RUNTIME_PAGE_CACHE,
  ]);

  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith('ramuu-') && !allowedRuntimeCaches.has(key)
          )
          .map((oldKey) => caches.delete(oldKey))
      );
      await clientsClaim();
    })()
  );
});

// Safe update trigger: only swaps worker when the client explicitly confirms update
swSelf.addEventListener('message', (event: any) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    void swSelf.skipWaiting();
  }
});

// Navigation handler:
// - Root / index.html serves version-locked precached app shell immediately (zero chunk mismatch)
// - Falls back cleanly to network -> runtime cache -> custom /offline.html
registerRoute(
  ({ request }) => request.mode === 'navigate',
  async ({ request, url }) => {
    const isRootAppShell =
      url.origin === swSelf.location.origin &&
      (url.pathname === '/' || url.pathname === '/index.html');

    if (isRootAppShell) {
      const precachedShell =
        (await matchPrecache('/index.html')) ||
        (await matchPrecache('index.html'));
      if (precachedShell) {
        return precachedShell;
      }
    }

    try {
      const networkResponse = await fetch(request);
      if (networkResponse && networkResponse.ok && isRootAppShell) {
        const cache = await caches.open(RUNTIME_PAGE_CACHE);
        void cache.put(request, networkResponse.clone());
      }
      return networkResponse;
    } catch {
      const cachedPage =
        (await caches.match(request)) ||
        (isRootAppShell ? await caches.match('/index.html') : undefined);
      if (cachedPage) {
        return cachedPage;
      }

      const offlineFallback =
        (await matchPrecache(OFFLINE_URL)) ||
        (await matchPrecache('offline.html')) ||
        (await caches.match(OFFLINE_URL));
      if (offlineFallback) {
        return offlineFallback;
      }

      return new Response('Offline — please reconnect to view this page.', {
        status: 503,
        statusText: 'Service Unavailable',
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }
  }
);

// Runtime caching for same-origin static assets (fonts, icons, images, scripts, styles)
registerRoute(
  ({ request, url }) =>
    url.origin === swSelf.location.origin &&
    ['style', 'script', 'font', 'image', 'manifest'].includes(request.destination),
  new CacheFirst({
    cacheName: RUNTIME_STATIC_CACHE,
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({
        maxEntries: 80,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      }),
    ],
  })
);

// Fallback for other same-origin requests
registerRoute(
  ({ url }) => url.origin === swSelf.location.origin,
  new StaleWhileRevalidate({
    cacheName: RUNTIME_PAGE_CACHE,
    plugins: [new CacheableResponsePlugin({ statuses: [0, 200] })],
  })
);

// Global catch handler ensuring navigations never hit browser network error pages
setCatchHandler(async ({ request }) => {
  if (request.destination === 'document' || request.mode === 'navigate') {
    const offlineResponse =
      (await matchPrecache(OFFLINE_URL)) ||
      (await matchPrecache('offline.html')) ||
      (await caches.match(OFFLINE_URL));
    if (offlineResponse) {
      return offlineResponse;
    }
  }
  return Response.error();
});
