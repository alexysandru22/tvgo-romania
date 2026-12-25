const http = require('http');

const PORT = process.env.PORT || 7000;
const PLAYLIST_URLS = (process.env.PLAYLIST_URLS || process.env.PLAYLIST_URL ||
  'https://iptv-org.github.io/iptv/countries/ro.m3u,https://iptv-org.github.io/iptv/countries/md.m3u,https://iptv-org.github.io/iptv/countries/bg.m3u,https://iptv-org.github.io/iptv/countries/hu.m3u,https://iptv-org.github.io/iptv/countries/rs.m3u,https://iptv-org.github.io/iptv/countries/ua.m3u')
  .split(',').map(s => s.trim()).filter(Boolean);
const CACHE_MS = 6 * 60 * 60 * 1000;

let cache = { at: 0, channels: [] };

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
    const url = (lines[i + 1] || '').trim();
    if (!/^https?:\/\//.test(url)) continue;
    const name = line.slice(line.lastIndexOf(',') + 1).trim();
    const logo = (line.match(/tvg-logo="([^"]*)"/) || [])[1] || '';
    const group = (line.match(/group-title="([^"]*)"/) || [])[1] || 'General';
    const cleanName = name.replace(/\s*\((\d+p|Not 24\/7)\)\s*/gi, ' ').replace(/\s+/g, ' ').trim();
    if (/\bradio\b/i.test(cleanName)) continue; // fara canale radio
    if (/(music|kids|animation)/i.test(group)) continue; // fara muzica, copii, desene animate
    let id = 'rotvgo-' + slug(cleanName);
    if (seen.has(id)) id = id + '-' + (seen.get(id) + 1);
    seen.set(id.replace(/-\d+$/, ''), (seen.get(id.replace(/-\d+$/, '')) || 0) + 1);
    channels.push({ id, name: cleanName, rawName: name, logo, group, url });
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
      if (!byUrl.has(c.url)) byUrl.set(c.url, c);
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
    id: 'ro.tvgo.stremio',
    version: '1.1.0',
    name: 'TVGo România',
    description: 'Canale TV românești live din lista publică iptv-org (' + channels.length + ' canale)',
    resources: ['catalog', 'meta', 'stream'],
    types: ['tv'],
    idPrefixes: ['rotvgo-'],
    catalogs: [{
      type: 'tv',
      id: 'rotvgo-all',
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

const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://localhost');
    const path = decodeURIComponent(u.pathname);

    if (path === '/' ) {
      const channels = await getChannels();
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end('<h1>TVGo România</h1><p>' + channels.length + ' canale românești live.</p>' +
        '<p><a href="stremio://' + req.headers.host + '/manifest.json">Instalează în Stremio</a></p>');
    }
    if (path === '/manifest.json') return send(res, await manifest());

    let m = path.match(/^\/catalog\/tv\/rotvgo-all(?:\/(.+))?\.json$/);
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
      return send(res, { streams: [{ url: c.url, title: c.name + ' • live', behaviorHints: { notWebReady: true } }] });
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end('{}');
  } catch (e) {
    console.error(e);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end('{}');
  }
});

server.listen(PORT, () => console.log('TVGo România addon on port ' + PORT));
