// The Corner Café's service worker.
// It caches the app shell, so the installed app opens even when the network is slow,
// and NEVER caches API responses, so what you see is always what the API sends.

// Bump the version with every release. Each installed copy of the app keeps the
// version it was installed with until its user opens it again.
const VERSION = '1.0.0'
const CACHE = `corner-cafe-shell-${VERSION}`

const SHELL = ['/', '/index.html', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png']

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
    ),
  )
})

function isApiRequest(url) {
  return url.origin !== self.location.origin || /^\/(v\d+|health)(\/|$)/.test(url.pathname)
}

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || isApiRequest(url)) return

  // The network first, so a change to the code shows up at once during the course,
  // and the cached shell when the network is not there.
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone()
        caches.open(CACHE).then((cache) => cache.put(event.request, copy))
        return response
      })
      .catch(() =>
        caches.match(event.request).then((cached) => cached ?? caches.match('/index.html')),
      ),
  )
})
