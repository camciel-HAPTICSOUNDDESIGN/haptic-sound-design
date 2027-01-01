// Googleマップの短い共有リンクを、元の長いURLに戻すだけの処理。
// 対象はGoogleマップのリンクに限り、ページの中身は読まず、記録も残さない。
const SHORT = new Set(['maps.app.goo.gl', 'goo.gl']);
const MAPS = new Set(['www.google.com', 'google.com', 'maps.google.com', 'www.google.co.jp', 'maps.google.co.jp']);
const json = (o, status = 200) => new Response(JSON.stringify(o), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' },
});

export async function onRequestGet({ request }) {
  const raw = new URL(request.url).searchParams.get('u') || '';
  if (raw.length > 2000) return json({ error: 'too long' }, 400);
  let u;
  try { u = new URL(raw); } catch { return json({ error: 'bad url' }, 400); }
  for (let i = 0; i < 5; i++) {
    if (u.protocol !== 'https:' || u.username || u.port) return json({ error: 'not allowed' }, 400);
    if (MAPS.has(u.hostname)) return json({ url: u.href });
    if (!SHORT.has(u.hostname) || (u.hostname === 'goo.gl' && !u.pathname.startsWith('/maps/'))) return json({ error: 'not allowed' }, 400);
    const r = await fetch(u.href, { redirect: 'manual' });
    const to = r.headers.get('location');
    if (!to) return json({ error: 'not found' }, 404);
    u = new URL(to, u);
    if (u.hostname === 'consent.google.com' && u.searchParams.get('continue')) u = new URL(u.searchParams.get('continue'));
  }
  return json({ error: 'too many redirects' }, 400);
}
