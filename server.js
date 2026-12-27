const http = require('http');

const PORT = process.env.PORT || 7000;
const PLAYLIST_URLS = (process.env.PLAYLIST_URLS || process.env.PLAYLIST_URL ||
  'https://iptv-org.github.io/iptv/languages/ron.m3u,https://iptv-org.github.io/iptv/countries/ro.m3u')
  .split(',').map(s => s.trim()).filter(Boolean);
const CACHE_MS = 6 * 60 * 60 * 1000;

const KEEP = new Set([
  'Bollywood Classic Romania',
  'AXN Black (United States) Romania (576i)',
  'AXN CEE Romania HD (1080i)',
  'AXN Spin (576i)',
  'AXN White (United States) (576i)',
  'CineWow (576i)',
  'Cinemaraton Plus (1080i)',
  'Cinemax (Czech Republic) Romania (576i)',
  'Cinemax 2 Romania (576i)',
  'FILMBOX+ Comedy Romania',
  'FILMBOX+ Hits Romania',
  'FILMBOX+ Love & Crime Romania',
  'FILMBOX+ One Romania',
  'Film Cafe Romania (576i)',
  'Film Mania Romania',
  'Film Now (576i)',
  'HBO (Romania) (576i)',
  'HBO 2 (Romania) (576i)',
  'HBO 3 (Romania) (576i)',
  'Nostalgia TV',
  'SkyShowtime 1',
  'SkyShowtime 2',
  'Viasat Kino (Romania) (576i)',
  'Warner TV (Romania) (576i)',
  'Timeless Dizi Channel (576i)',
  'BBC Earth Romania (576i)',
  'Viasat Explore (Romania) (576i)',
  'Viasat History (Romania) (576i)',
  'Viasat Nature (Romania) (576i)',
  'Pro Arena HD',
  'BBC First Romania (576i)',
  'Viasat Epic Drama Romania (576i)',
  'Crime + Investigation (Romania)',
  'History (Romania) (576i)',
  'Love Nature 4K [Geo-blocked]',
  'National Geographic (Romania) (576i)',
  'National Geographic Wild (Romania) HD (1080i)',
  'The Fishing & Hunting Channel HD',
  'Travel Mix',
  'HGTV (Romania) (576i)',
  'TLC (Romania) (576i)',
  'AntenaPlay Events [Not 24/7]',
  'AntenaSport',
  'Digi Sport 1 HD (1080i)',
  'Digi Sport 2 HD (1080i)',
  'Digi Sport 3 (576i)',
  'Digi Sport 4 (1080i)',
  'Eurosport 1 Romania',
  'Eurosport 2 Romania',
  'NBA AntenaPlay',
  'NHL AntenaPlay [Not 24/7]',
  'Prima Sport 1',
  'Prima Sport 2',
  'Prima Sport 3',
  'Prima Sport 4',
  'Prima Sport 5 HD (1080i)',
  'Realitatea Sportiva',
  'Sport Extra',
  'TVR Sport',
  'Antena 1 (Romania) HD',
  'PRO TV HD'
]);

let cache = { at: 0, channels: [] };

// Surse inlocuite verificat 2026-12-27:
// Viasat Kino din lista e MPEG-2+MP2 (sunet fara imagine pe Samsung);
// varianta rundle e H.264 720x576 + AAC, compatibila.
const OVERRIDES = {
  'Viasat Kino (Romania) (576i)': 'https://rundle.tv/proxy5.php?src=https://flash1.bogulus1.cfd/tivi10/usergenrxs4f7zc.m3u8'
};

function slug(s) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function parsePlaylist(text) {
  const lines = text.split(/\r?\n/);
  const channels = [];
  const seen = new Map();
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line.startsWith('#EXTINF')) continue;
    let j = i + 1; while (j < lines.length && lines[j].trim().startsWith('#')) j++;
    const url = (lines[j] || '').trim();
    if (!/^https?:\/\//.test(url)) continue;
    const name = line.slice(line.lastIndexOf(',') + 1).trim();
    const logo = (line.match(/tvg-logo="([^"]*)"/) || [])[1] || '';
    const group = (line.match(/group-title="([^"]*)"/) || [])[1] || 'General';
    const cleanName = name.replace(/\s*\((\d+p|Not 24\/7)\)\s*/gi, ' ').replace(/\s+/g, ' ').trim();
    if (/\bradio\b/i.test(cleanName)) continue; // fara canale radio
    if (/(music|kids|animation)/i.test(group)) continue; // fara muzica, copii, desene animate
    if (!KEEP.has(cleanName)) continue; // doar canalele alese de Alexandru
    let id = 'tvro-' + slug(cleanName);
    if (seen.has(id)) id = id + '-' + (seen.get(id) + 1);
    seen.set(id.replace(/-\d+$/, ''), (seen.get(id.replace(/-\d+$/, '')) || 0) + 1);
    channels.push({ id, name: cleanName, rawName: name, logo, group, url: OVERRIDES[cleanName] || url });
  }
  channels.sort((a, b) => a.name.localeCompare(b.name, 'ro'));
  return channels;
}

async function getChannels() {
  if (cache.channels.length && Date.now() - cache.at < CACHE_MS) return cache.channels;
  try {
    const texts = await Promise.all(PLAYLIST_URLS.map(async u => {
      const res = await fetch(u);
      if (!res.ok) throw new Error('playlist ' + res.status);
      return res.text();
    }));
    const byUrl = new Map();
    for (const c of parsePlaylist(texts.join('\n'))) {
      if (!byUrl.has(c.name)) byUrl.set(c.name, c);
    }
    const channels = [...byUrl.values()].sort((a, b) => a.name.localeCompare(b.name, 'ro'));
    if (channels.length) cache = { at: Date.now(), channels };
  } catch (e) {
    console.error('Playlist fetch failed:', e.message);
  }
  return cache.channels;
}

function genres(channels) {
  return [...new Set(channels.map(c => c.group))].sort();
}

async function manifest() {
  const channels = await getChannels();
  return {
    id: 'ro.tvgo.romania2',
    version: '3.6.0',
    name: 'TVGo România',
    description: 'Canale TV românești live din lista publică iptv-org (' + channels.length + ' canale)',
    resources: ['catalog', 'meta', 'stream'],
    types: ['tv'],
    idPrefixes: ['tvro-'],
    catalogs: [{
      type: 'tv',
      id: 'canale-ro-v10',
      name: 'Canale românești',
      extra: [
        { name: 'search', isRequired: false },
        { name: 'genre', isRequired: false, options: genres(channels) },
        { name: 'skip', isRequired: false }
      ]
    }],
    behaviorHints: { configurable: false }
  };
}

function toMeta(c) {
  return {
    id: c.id,
    type: 'tv',
    name: c.name,
    poster: c.logo || undefined,
    posterShape: 'square',
    background: c.logo || undefined,
    description: 'România • ' + c.group + ' • live',
    genres: [c.group]
  };
}

function send(res, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(200, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=3600'
  });
  res.end(body);
}


// Canalele HBO/Cinemax etc. vin printr-un proxy care ascunde bucatile video
// sub adrese .html/.htm. Telefonul le reda, dar playerul Samsung le refuza.
// Le rescriem prin serverul nostru cu terminatii normale .m3u8 / .ts.
const crypto = require('crypto');
const PROXY_KEY = process.env.PROXY_SECRET || 'tvgo-romania-v10';
function sign(target) {
  return crypto.createHmac('sha256', PROXY_KEY).update(target).digest('hex').slice(0, 24);
}
function isProxiedChannel(url) {
  // Prin serverul nostru (https, .m3u8/.ts) trec: canalele rundle.tv
  // (bucati .html/.htm refuzate de Samsung) si cele http:// simple
  // (playerul TV poate refuza http necriptat).
  try {
    const u = new URL(url);
    return u.hostname === 'rundle.tv' || u.hostname.endsWith('colatvromania.com') || u.protocol === 'http:';
  } catch { return false; }
}
function baseUrl(req) {
  const proto = req.headers['x-forwarded-proto'] || (/^(localhost|127\.)/.test(req.headers.host || '') ? 'http' : 'https');
  return proto + '://' + req.headers.host + '/v10';
}
function hlsUrl(req, kind, target) {
  return baseUrl(req) + '/hls/' + kind + '?u=' + encodeURIComponent(target) + '&s=' + sign(target);
}
function checkSig(u) {
  const target = u.searchParams.get('u') || '';
  return target && u.searchParams.get('s') === sign(target) ? target : '';
}
async function fetchUpstream(target) {
  const u = new URL(target);
  if (!/^https?:$/.test(u.protocol)) throw new Error('protocol nepermis');
  let last;
  for (let i = 0; i < 2; i++) {
    try {
      const res = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0' }, redirect: 'follow', signal: AbortSignal.timeout(30000) });
      if (res.ok || i === 1) return res;
      last = res;
    } catch (e) { if (i === 1) throw e; }
    await new Promise(r => setTimeout(r, 600));
  }
  return last;
}
async function sendPlaylist(req, res, target) {
  const up = await fetchUpstream(target);
  if (!up.ok) { res.writeHead(502); return res.end('upstream ' + up.status); }
  const text = await up.text();
  const lines = text.split(/\r?\n/);
  let nextIsVariant = false;
  const out = lines.map(line => {
    const t = line.trim();
    if (!t) return line;
    if (t.startsWith('#')) {
      if (t.startsWith('#EXT-X-STREAM-INF')) nextIsVariant = true;
      return line.replace(/URI="([^"]+)"/g, (m, uri) =>
        'URI="' + hlsUrl(req, 'segment.ts', new URL(uri, target).href) + '"');
    }
    const abs = new URL(t, target).href;
    const kind = nextIsVariant ? 'playlist.m3u8' : 'segment.ts';
    if (kind === 'segment.ts' && abs.includes('rundle.tv')) prefetchSegment(abs);
    nextIsVariant = false;
    return hlsUrl(req, kind, abs);
  }).join('\n');
  res.writeHead(200, {
    'Content-Type': 'application/vnd.apple.mpegurl',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'no-store'
  });
  res.end(out);
}
const segCache = new Map();
function prefetchSegment(target) {
  if (segCache.has(target) || segCache.size > 16) return;
  const p = (async () => {
    const up = await fetchUpstream(target);
    if (!up.ok) throw new Error('upstream ' + up.status);
    return Buffer.from(await up.arrayBuffer());
  })();
  p.catch(() => segCache.delete(target));
  segCache.set(target, p);
  setTimeout(() => segCache.delete(target), 120000).unref();
}
async function sendSegment(req, res, target) {
  if (segCache.has(target)) {
    try {
      const buf = await segCache.get(target);
      res.writeHead(200, { 'Content-Type': 'video/mp2t', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' });
      return res.end(buf);
    } catch { segCache.delete(target); }
  }
  const up = await fetchUpstream(target);
  if (!up.ok || !up.body) { res.writeHead(502); return res.end('upstream ' + up.status); }
  res.writeHead(200, {
    'Content-Type': 'video/mp2t',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'no-store'
  });
  try {
    for await (const chunk of up.body) {
      if (res.destroyed) break;
      if (!res.write(chunk)) await new Promise(r => res.once('drain', r));
    }
  } catch (e) {
    console.error('segment intrerupt:', e.message);
  }
  if (!res.destroyed) res.end();
}

const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://localhost');
    const path = decodeURIComponent(u.pathname).replace(/^\/v[0-9]+(?=\/)/, '');

    if (path === '/' ) {
      const channels = await getChannels();
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end('<h1>TVGo România</h1><p>' + channels.length + ' canale românești live.</p>' +
        '<p><a href="stremio://' + req.headers.host + '/manifest.json">Instalează în Stremio</a></p>');
    }

    if (path === '/hls/playlist.m3u8') { const t = checkSig(u); if (!t) { res.writeHead(403); return res.end('semnatura invalida'); } return await sendPlaylist(req, res, t); }
    if (path === '/hls/segment.ts') { const t = checkSig(u); if (!t) { res.writeHead(403); return res.end('semnatura invalida'); } return await sendSegment(req, res, t); }

    if (path === '/manifest.json') return send(res, await manifest());

    let m = path.match(/^\/catalog\/tv\/canale-ro-v10(?:\/(.+))?\.json$/);
    if (m) {
      let channels = await getChannels();
      const extra = {};
      if (m[1]) for (const part of m[1].split('&')) {
        const [k, v] = part.split('=');
        extra[k] = decodeURIComponent(v || '');
      }
      if (extra.genre) channels = channels.filter(c => c.group === extra.genre);
      if (extra.search) {
        const q = extra.search.toLowerCase();
        channels = channels.filter(c => c.name.toLowerCase().includes(q));
      }
      const skip = parseInt(extra.skip || '0', 10) || 0;
      return send(res, { metas: channels.slice(skip, skip + 100).map(toMeta) });
    }

    m = path.match(/^\/meta\/tv\/(.+)\.json$/);
    if (m) {
      const c = (await getChannels()).find(x => x.id === m[1]);
      if (!c) { res.writeHead(404); return res.end('{}'); }
      return send(res, { meta: toMeta(c) });
    }

    m = path.match(/^\/stream\/tv\/(.+)\.json$/);
    if (m) {
      const c = (await getChannels()).find(x => x.id === m[1]);
      if (!c) return send(res, { streams: [] });
      const url = isProxiedChannel(c.url) ? hlsUrl(req, 'playlist.m3u8', c.url) : c.url;
      return send(res, { streams: [{ url, title: c.name + ' • live', behaviorHints: { notWebReady: true } }] });
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end('{}');
  } catch (e) {
    console.error(e);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end('{}');
  }
});

process.on('unhandledRejection', e => console.error('unhandledRejection:', e && e.message));
process.on('uncaughtException', e => console.error('uncaughtException:', e && e.message));
server.listen(PORT, () => console.log('TVGo România addon on port ' + PORT));
