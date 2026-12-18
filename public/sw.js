/* ResearchMate AI service worker.
 * Precaches the app shell and the hashed JS/CSS referenced by index.html so the
 * very first offline reload works, not just later visits. Bump VERSION when
 * changing this file's caching behaviour. */
const VERSION = 'rm-v2'
const SHELL = [
  '/manifest.webmanifest',
  '/logo-mark.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION)
    await cache.addAll(SHELL)
    // index.html is not hashed, so fetch it fresh, store it, and precache whatever it points to.
    const res = await fetch('/index.html', { cache: 'reload' })
    const html = await res.clone().text()
    await cache.put('/index.html', res)
    await cache.put('/', new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))
    const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
    await cache.addAll([...new Set(assets)].map((url) => new Request(url, { cache: 'reload' })))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const res = await fetch(req)
        if (res.ok) {
          const copy = res.clone()
          caches.open(VERSION).then((cache) => cache.put('/index.html', copy))
        }
        return res
      } catch {
        const cache = await caches.open(VERSION)
        return (await cache.match('/index.html')) || (await cache.match('/')) || Response.error()
      }
    })())
    return
  }

  event.respondWith((async () => {
    const cache = await caches.open(VERSION)
    const hit = await cache.match(req)
    if (hit) return hit
    try {
      const res = await fetch(req)
      if (res.ok) cache.put(req, res.clone())
      return res
    } catch {
      return Response.error()
    }
  })())
})
