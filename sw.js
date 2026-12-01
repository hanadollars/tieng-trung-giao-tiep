/* Service worker: cho phép mở app khi mất mạng sau lần đầu.
   Khi cập nhật code, đổi số VERSION để máy của bé tải bản mới. */
const VERSION = 'v2';
const CACHE = 'be-hoc-tieng-trung-' + VERSION;
const AUDIO_CACHE = 'be-hoc-tieng-trung-audio';   // giữ qua các phiên bản: file MP3 không đổi
const CORE = ['/', '/index.html', '/css/style.css', '/js/core.js', '/js/app.js', '/manifest.webmanifest', '/icons/icon.svg', '/icons/icon-192.png', '/audio/index.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== AUDIO_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const putOk = (name, req, res) => { if (res && (res.status === 200 || res.type === 'opaque')) { const cp = res.clone(); caches.open(name).then(c => c.put(req, cp)).catch(() => {}); } return res; };

/* Trả về đúng đoạn byte khi trình duyệt (Safari) xin "Range" — nếu không, iPhone có thể không phát được file đã lưu */
async function rangeResponse(req, res) {
  const range = req.headers.get('range');
  if (!range || res.status !== 200) return res;
  const buf = await res.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const size = buf.byteLength;
  let start = m[1] ? +m[1] : 0, end = m[2] ? +m[2] : size - 1;
  if (!m[1] && m[2]) { start = size - +m[2]; end = size - 1; }
  end = Math.min(end, size - 1);
  if (start >= size || start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: { 'Content-Type': 'audio/mpeg', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' },
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // File phát âm: chỉ lưu khi bé đã nghe (không tải trước), lần sau lấy từ bộ nhớ máy
    if (url.pathname.startsWith('/audio/') && url.pathname.endsWith('.mp3')) {
      const key = url.origin + url.pathname;
      e.respondWith(caches.open(AUDIO_CACHE).then(c => c.match(key)).then(hit => {
        if (hit) return rangeResponse(req, hit);
        return fetch(key).then(res => { putOk(AUDIO_CACHE, key, res); return rangeResponse(req, res.clone()); })
          .catch(() => fetch(req));
      }));
      return;
    }
    // Trang & file của app: lấy bản mới từ mạng trước, mất mạng thì dùng bản đã lưu
    e.respondWith(fetch(req).then(res => putOk(CACHE, req, res))
      .catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('/index.html') : Response.error()))));
    return;
  }
  // Font chữ & dữ liệu nét chữ (CDN): dùng bản đã lưu trước cho nhanh
  if (/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/.test(url.host)) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => putOk(CACHE, req, res))));
  }
});
