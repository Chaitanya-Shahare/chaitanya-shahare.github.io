(function client(c) {
const n = navigator, ua = n.userAgent;
const off = n.doNotTrack === '1' || window.doNotTrack === '1' || n.globalPrivacyControl === true
|| (!c.test && (location.hostname !== c.host || /bot|crawl|spider|headless|lighthouse/i.test(ua)));
const hex = (Date.now().toString(16).padStart(12, '0') + '7' + [...crypto.getRandomValues(new Uint8Array(10))].map((b) => b.toString(16).padStart(2, '0')).join('')).slice(0, 32);
const id = [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), 'a' + hex.slice(17, 20), hex.slice(20)].join('-');
const tags = [...new URLSearchParams(location.search)].filter(([k]) => /^utm_(source|medium|campaign|content|term)$/.test(k));
let from = '';
try { from = new URL(document.referrer).origin; } catch { /* opened directly */ }
const base = {
product: c.product, $process_person_profile: false, $session_id: id, $host: location.host, $pathname: location.pathname,
$current_url: location.origin + location.pathname + (tags.length ? '?' + new URLSearchParams(tags) : ''),
$referrer: from || '$direct', $referring_domain: from ? new URL(from).host : '$direct',
$device_type: /iPad|Tablet/.test(ua) || (/Macintosh/.test(ua) && n.maxTouchPoints > 1) ? 'Tablet' : /Mobi|iPhone|Android/.test(ua) ? 'Mobile' : 'Desktop',
...Object.fromEntries(tags), ...(c.test ? { test: true } : {}),
};
const send = (event, more) => {
if (off || n.onLine === false) return;
fetch(c.to, { method: 'POST', body: JSON.stringify({ api_key: c.key, event, distinct_id: id, properties: { ...base, ...more } }), keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(() => {});
};
window.siteEvent = send;
if (document.prerendering) document.addEventListener('prerenderingchange', () => send('$pageview'), { once: true });
else send('$pageview');
for (const type of ['click', 'submit']) document.addEventListener(type, (e) => {
const el = e.target.closest?.('[data-track]');
if (el && (el.tagName === 'FORM') === (type === 'submit')) send(el.dataset.track);
});
})({"key":"phc_wKiSc4RYHcLmq46VWmUdiaGoZJfYGLhtRUCRTDrdFtag","to":"https://us.i.posthog.com/i/v0/e/","product":"pagemender","host":"chaitanyashahare.com","test":false});