/**
 * Sahmati consent log — Cloudflare Worker (free tier).
 *
 * POST /log        <- the widget posts a consent record (CORS enabled)
 * GET  /export?key=ADMIN_KEY -> CSV of every record
 * GET  /count?key=ADMIN_KEY  -> { count }
 *
 * Setup (2 minutes):
 *   1. wrangler kv namespace create CONSENT
 *   2. Paste the id into wrangler.toml (binding = "CONSENT")
 *   3. wrangler secret put ADMIN_KEY
 *   4. wrangler deploy
 */
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: Object.assign({ 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, CORS)
  });
}

function csv(v) {
  return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });

    if (request.method === 'POST' && url.pathname === '/log') {
      let rec;
      try {
        const raw = await request.text();
        if (raw.length > 4096) return json({ ok: false, error: 'too large' }, 413);
        rec = JSON.parse(raw);
      } catch (e) {
        return json({ ok: false, error: 'bad json' }, 400);
      }
      if (!rec || typeof rec.id !== 'string' || !rec.choices || typeof rec.choices !== 'object') {
        return json({ ok: false, error: 'bad record' }, 400);
      }
      // keep only what we need
      const clean = {
        id: rec.id.slice(0, 64),
        ts: typeof rec.ts === 'string' ? rec.ts.slice(0, 40) : new Date().toISOString(),
        v: Number(rec.v) || 1,
        site: String(rec.site || '').slice(0, 120),
        source: String(rec.source || 'banner').slice(0, 40),
        choices: {
          analytics: !!rec.choices.analytics,
          marketing: !!rec.choices.marketing,
          functional: !!rec.choices.functional
        }
      };
      const key = 'c:' + clean.ts + ':' + clean.id;
      await env.CONSENT.put(key, JSON.stringify(clean), { expirationTtl: 60 * 60 * 24 * 400 });
      return json({ ok: true });
    }

    if (request.method === 'GET' && (url.pathname === '/export' || url.pathname === '/count')) {
      if (!env.ADMIN_KEY || url.searchParams.get('key') !== env.ADMIN_KEY) {
        return json({ ok: false, error: 'unauthorized' }, 401);
      }
      let cursor;
      let keys = [];
      do {
        const page = await env.CONSENT.list({ prefix: 'c:', cursor });
        keys = keys.concat(page.keys);
        cursor = page.list_complete ? null : page.cursor;
      } while (cursor);

      if (url.pathname === '/count') return json({ ok: true, count: keys.length });

      const rows = ['consent_id,timestamp,version,site,source,necessary,analytics,marketing,functional'];
      for (const k of keys) {
        const rec = await env.CONSENT.get(k.name, 'json');
        if (!rec) continue;
        rows.push([
          csv(rec.id), csv(rec.ts), csv(rec.v), csv(rec.site), csv(rec.source), csv('true'),
          csv(rec.choices.analytics ? 'true' : 'false'),
          csv(rec.choices.marketing ? 'true' : 'false'),
          csv(rec.choices.functional ? 'true' : 'false')
        ].join(','));
      }
      return new Response(rows.join('\n'), {
        headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="consent-log.csv"', 'Cache-Control': 'no-store' }
      });
    }

    return json({ ok: true, service: 'sahmati-consent-log', endpoints: ['POST /log', 'GET /export?key=', 'GET /count?key='] });
  }
};
