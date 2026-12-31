// Serves today's wallpaper at /today.jpg?tz=Area/City. Everything else is a static file. Nothing is logged or stored.
export function wallpaperPath(tz, fallback, now) {
  let parts;
  for (const zone of [tz, fallback, 'America/New_York']) {
    if (!zone) continue;
    try { parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now); break; } catch {}
  }
  const n = k => +parts.find(p => p.type === k).value, y = n('year');
  const total = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365;
  const day = Math.round((Date.UTC(y, n('month') - 1, n('day')) - Date.UTC(y, 0, 1)) / 864e5) + 1;
  return `/wall/${total}/${day}.jpg`;
}
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname !== '/today.jpg') return env.ASSETS.fetch(req);
    const r = await env.ASSETS.fetch(new URL(wallpaperPath(u.searchParams.get('tz'), req.cf?.timezone, new Date()), u));
    return new Response(r.body, { status: r.status, headers: { 'content-type': 'image/jpeg', 'cache-control': 'no-store' } });
  },
};
