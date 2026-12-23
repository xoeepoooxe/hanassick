/*
 * 하나씩 서비스 워커
 * 목적: 인터넷이 끊겨도 긴급 안내(/emergency)와 수상한 전화(/scam-call)는 보이게 한다.
 * - 설치할 때 두 페이지와 그 페이지가 쓰는 CSS·JS를 미리 받아둔다.
 * - 화면 이동: 네트워크 먼저, 실패하면 캐시, 그래도 없으면 긴급 안내.
 * - /_next/static(이름에 해시가 붙은 파일): 캐시 먼저.
 * - /api 는 절대 캐시하지 않는다(사진·문자를 남기지 않기 위해).
 */
const CACHE = 'hanassik-v2';
const OFFLINE_PAGES = ['/emergency', '/scam-call'];
const OFFLINE_PAGE = '/emergency';

async function precache() {
  const cache = await caches.open(CACHE);
  const assets = new Set();
  for (const page of OFFLINE_PAGES) {
    const res = await fetch(page, { cache: 'no-store' }).catch(() => null);
    if (!res || !res.ok) continue;
    const html = await res.clone().text();
    await cache.put(page, res);
    for (const url of html.match(/\/_next\/static\/[^"'\s)]+/g) || []) assets.add(url);
  }
  await Promise.all([...assets].map((url) => cache.add(url).catch(() => {})));
  await cache.add('/icon.svg').catch(() => {});
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && OFFLINE_PAGES.includes(url.pathname)) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(url.pathname, copy));
          }
          return res;
        })
        .catch(async () => (await caches.match(url.pathname)) || (await caches.match(OFFLINE_PAGE)) || Response.error()),
    );
    return;
  }

  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
  }
});
