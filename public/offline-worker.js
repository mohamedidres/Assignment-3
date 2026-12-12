/* global caches, fetch, importScripts, self, URL */

importScripts('./offline-assets.js')

const assetUrls = self.offlineAssets.map(
  (asset) => new URL(asset, self.registration.scope).href,
)
const indexUrl = new URL('index.html', self.registration.scope).href

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(self.offlineCacheName)
      await cache.addAll(assetUrls)
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys()
      await Promise.all(
        names
          .filter(
            (name) =>
              name.startsWith('smart-trip-shell-') &&
              name !== self.offlineCacheName,
          )
          .map((name) => caches.delete(name)),
      )
    })(),
  )
})

// This listener owns only the production shell. MSW owns the API requests.
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) {
    return
  }

  if (request.mode === 'navigate' && !url.pathname.startsWith('/api/')) {
    event.stopImmediatePropagation()
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(self.offlineCacheName)
        return cache.match(indexUrl)
      }),
    )
  } else if (assetUrls.includes(url.href)) {
    event.stopImmediatePropagation()
    event.respondWith(
      (async () => {
        const cache = await caches.open(self.offlineCacheName)
        return (
          (await cache.match(url.href, { ignoreVary: true })) ?? fetch(request)
        )
      })(),
    )
  }
})

// Keep the app shell registered when MSW closes its last client.
self.registration.unregister = async () => false
importScripts('./mockServiceWorker.js')
