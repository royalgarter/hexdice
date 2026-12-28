const CACHE_NAME = 'hexdice-cache-v11';
const CORE_ASSETS = [
	'/',
	'/index.html',
	'/rules.html',
	'/blog.html',
	'/assets/assets-manifest.json'
];

async function fetchAssets() {
	try {
		const response = await fetch('/assets/assets-manifest.json');
		const urlsToCache = await response.json();
		console.log(`Caching ${urlsToCache.length} assets from manifest`);

		// Chunking to handle large manifests and avoid atomicity failure of cache.addAll
		const CHUNK_SIZE = 20;
		for (let i = 0; i < urlsToCache.length; i += CHUNK_SIZE) {
			const chunk = urlsToCache.slice(i, i + CHUNK_SIZE);
			try {
				await cache.addAll(chunk);
			} catch (err) {
				console.warn('Failed to cache chunk, attempting individual items:', err);
				// If a chunk fails, try to add individual items so one failure doesn't block the rest
				await Promise.all(chunk.map(url =>
					cache.add(url).catch(e => console.error('Failed to cache asset:', url, e))
				));
			}
		}
		console.log(`Finished caching assets from manifest`);
		return;
	} catch (error) {
		console.error('Failed to load assets manifest:', error);
	}
}

self.addEventListener('install', (event) => {
	console.log('Service Worker installing...');
	event.waitUntil(
		caches.open(CACHE_NAME)
			.then(async (cache) => {
				console.log('Opened cache');
				// First cache core assets
				await cache.addAll(CORE_ASSETS);
				
				// fetchAssets();
			})
			.then(() => {
				console.log('Service Worker installed successfully');
				return self.skipWaiting();
			})
			.catch((error) => {
				console.error('Service Worker installation failed:', error);
			})
	);
});

function cacheFallback(event) {
	return caches.match(event.request).then((cachedResponse) => {
		if (cachedResponse) return cachedResponse;

		// If both cache and network fail, return offline fallback for documents
		if (event.request.destination === 'document') {
			return caches.match('/');
		}
		return new Response('Offline - resource not cached', {
			headers: { 'Content-Type': 'text/plain' }
		});
	});
}

function fetchEvent(event) {
	// JS/CSS: force server revalidation so code updates land immediately.
	// Other assets (sprites, sounds) keep default HTTP caching.
	const dest = event.request.destination;
	const forceRevalidate = dest === 'script' || dest === 'style' || /\.(js|css)(\?|$)/.test(event.request.url);
	const request = forceRevalidate ? new Request(event.request, { cache: 'no-cache' }) : event.request;

	// Network-first: always try live server, cache is fallback only
	return fetch(request).then(
		(response) => {
			// Server error (5xx) — prefer cached copy if available
			if (response && response.status >= 500) {
				return caches.match(event.request).then((cachedResponse) => cachedResponse || response);
			}

			// Only cache valid same-origin responses
			if (!response || response.status !== 200 || response.type !== 'basic') {
				return response;
			}

			// Clone the response to cache it
			const responseToCache = response.clone();

			caches.open(CACHE_NAME)
				.then((cache) => {
					cache.put(event.request, responseToCache);
				});

			return response;
		}
	).catch(() => {
		// Network failed, try cache
		return cacheFallback(event);
	});
}

self.addEventListener('fetch', (event) => {
	// Skip cross-origin requests
	if (!event.request.url.startsWith(self.location.origin)) {
		return;
	}

	event.respondWith(fetchEvent(event));
});

self.addEventListener('activate', (event) => {
	const cacheWhitelist = [CACHE_NAME];
	event.waitUntil(
		caches.keys().then((cacheNames) => {
			return Promise.all(
				cacheNames.map((cacheName) => {
					if (cacheWhitelist.indexOf(cacheName) === -1) {
						console.log('Deleting old cache:', cacheName);
						return caches.delete(cacheName);
					}
				})
			);
		}).then(() => {
			console.log('Service Worker activated');
			return self.clients.claim();
		})
	);
});
