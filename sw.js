import { readingAudio } from './lessons.js';

const cacheName = 'af-learn-6';
const assets = [
  './', './index.html', './style.css', './app.js', './lessons.js', './manifest.webmanifest',
  './clock/', './primer/', './primer/assets/primer.js', './primer/assets/styles-DkUF1J2d.css', './icon-192.png', './icon-512.png',
  ...[...readingAudio, 'math-add-hint', 'math-take-away-hint'].map(name => './audio/' + name + '.mp3')
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(name => name.startsWith('af-learn-') && name !== cacheName).map(name => caches.delete(name))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const url = new URL(request.url);
  if (!assets.some(path => new URL(path, self.registration.scope).href === request.url)) return;
  const range = request.headers.get('Range');
  if (range && !/^bytes=\d+-\d*$/.test(range)) return;
  event.respondWith(caches.open(cacheName).then(async cache => {
    const cached = await cache.match(request);
    if (!cached) return fetch(request);
    if (!range || !url.pathname.endsWith('.mp3')) return cached;

    const audio = await cached.arrayBuffer();
    const [startText, endText] = range.slice(6).split('-');
    const start = Number(startText);
    const end = endText ? Math.min(Number(endText), audio.byteLength - 1) : audio.byteLength - 1;
    if (start > end) return new Response(null, {
      status: 416,
      headers: {'Content-Range': 'bytes */' + audio.byteLength}
    });
    return new Response(audio.slice(start, end + 1), {
      status: 206,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Accept-Ranges': 'bytes',
        'Content-Length': String(end - start + 1),
        'Content-Range': 'bytes ' + start + '-' + end + '/' + audio.byteLength
      }
    });
  }));
});
