import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { Router } from 'express';

const execFileAsync = promisify(execFile);

const INSTAGRAM_URL = 'https://www.instagram.com/teamroyalvictory';
const INSTAGRAM_HANDLE = 'teamroyalvictory';
const YOUTUBE_URL = 'https://www.youtube.com/@TeamRoyalVictoryDreamRiders';
const YOUTUBE_CHANNEL_ID = 'UCN0D013Wx_KPftCbBQZAPIQ';
const CACHE_MS = 15 * 60 * 1000;

const browserHeaders = {
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
  Accept: 'text/html,application/json;q=0.9,*/*;q=0.8',
};

let cache = { at: 0, payload: null };
const instagramMedia = new Map();

function decodeXml(value) {
  return String(value || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .trim();
}

function parseYoutube(xml) {
  const channelName = decodeXml((xml.match(/<name>([^<]*)<\/name>/) || [])[1]);
  const posts = xml
    .split('<entry>')
    .slice(1, 5)
    .map((entry) => {
      const id = (entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1];
      if (!id) return null;
      const title = decodeXml((entry.match(/<title>([^<]*)<\/title>/) || [])[1]);
      const published = (entry.match(/<published>([^<]+)<\/published>/) || [])[1] || '';
      const thumbnail =
        (entry.match(/<media:thumbnail url="([^"]+)"/) || [])[1] ||
        `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
      return {
        id,
        title,
        published,
        thumbnail,
        url: `https://www.youtube.com/watch?v=${id}`,
      };
    })
    .filter(Boolean);

  return {
    url: YOUTUBE_URL,
    name: channelName || 'YouTube',
    posts,
  };
}

function unescapeJson(value) {
  return JSON.parse(`"${value}"`);
}

function parseInstagram(html) {
  const posts = [];
  const seen = new Set();

  for (const part of html.split('"code":"').slice(1)) {
    const id = (part.match(/^([A-Za-z0-9_-]+)"/) || [])[1];
    if (!id || seen.has(id)) continue;
    const window = part.slice(0, 4000);
    const captionRaw = (window.match(/"caption":\{"text":"((?:\\.|[^"\\])*)"/) || [])[1];
    const imageRaw = (window.match(/"display_uri":"((?:\\.|[^"\\])*)"/) || [])[1];
    if (!imageRaw) continue;

    let caption = '';
    let image = '';
    try {
      caption = captionRaw ? unescapeJson(captionRaw) : '';
      image = unescapeJson(imageRaw);
    } catch {
      continue;
    }
    if (!image.startsWith('https://')) continue;

    const reel = window.includes('"product_type":"clips"');
    seen.add(id);
    instagramMedia.set(id, image);
    posts.push({
      id,
      caption: caption.replace(/\s+/g, ' ').trim().slice(0, 180),
      thumbnail: `/api/social?media=${id}`,
      url: `https://www.instagram.com/${reel ? 'reel' : 'p'}/${id}/`,
      kind: reel ? 'reel' : 'post',
    });
    if (posts.length >= 4) break;
  }

  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  const name = title
    .split('(')[0]
    .replace(/&amp;/g, '&')
    .replace(/&#064;/g, '@')
    .trim();

  return {
    url: INSTAGRAM_URL,
    handle: INSTAGRAM_HANDLE,
    name: name || 'Instagram',
    available: posts.length > 0,
    posts,
  };
}

const PYTHON_FETCH = `
import sys, urllib.request
url = sys.argv[1]
request = urllib.request.Request(url, headers={
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "none",
    "Sec-Fetch-User": "?1",
    "Upgrade-Insecure-Requests": "1",
})
with urllib.request.urlopen(request, timeout=12) as response:
    sys.stdout.buffer.write(response.read())
`;

async function fetchBytes(url) {
  const { stdout } = await execFileAsync('python3', ['-c', PYTHON_FETCH, url], {
    timeout: 15000,
    maxBuffer: 4 * 1024 * 1024,
    encoding: 'buffer',
  });
  return stdout;
}

async function fetchInstagram() {
  const empty = {
    url: INSTAGRAM_URL,
    handle: INSTAGRAM_HANDLE,
    name: 'Instagram',
    available: false,
    posts: [],
  };

  try {
    const html = (await fetchBytes(INSTAGRAM_URL)).toString('utf8');
    return parseInstagram(html);
  } catch {
    return empty;
  }
}

async function fetchYoutube() {
  const response = await fetch(
    `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`,
    { headers: browserHeaders, signal: AbortSignal.timeout(8000) },
  );
  if (!response.ok) {
    throw new Error(`YouTube feed ${response.status}`);
  }
  return parseYoutube(await response.text());
}

async function loadFeeds() {
  const [instagram, youtube] = await Promise.all([
    fetchInstagram(),
    fetchYoutube().catch(() => ({
      url: YOUTUBE_URL,
      name: 'YouTube',
      posts: [],
    })),
  ]);
  return { ok: true, instagram, youtube };
}

async function sendInstagramMedia(code, res) {
  if (!/^[A-Za-z0-9_-]{5,20}$/.test(code)) {
    res.status(400).end();
    return;
  }
  if (!instagramMedia.has(code)) {
    try {
      await fetchInstagram();
    } catch {
      res.status(404).end();
      return;
    }
  }
  const imageUrl = instagramMedia.get(code);
  if (!imageUrl || !imageUrl.startsWith('https://') || !imageUrl.includes('cdninstagram.com')) {
    res.status(404).end();
    return;
  }
  try {
    const image = await fetchBytes(imageUrl);
    const type = image[0] === 0xff && image[1] === 0xd8
      ? 'image/jpeg'
      : image[0] === 0x89
        ? 'image/png'
        : 'image/jpeg';
    res.set('Content-Type', type);
    res.set('Cache-Control', 'public, max-age=3600');
    res.send(image);
  } catch {
    res.status(404).end();
  }
}

export function createSocialRouter() {
  const router = Router();

  router.get('/media/:code', (req, res) => sendInstagramMedia(req.params.code, res));

  router.get('/', async (req, res) => {
    if (typeof req.query.media === 'string') {
      await sendInstagramMedia(req.query.media, res);
      return;
    }
    if (cache.payload && Date.now() - cache.at < CACHE_MS) {
      res.json(cache.payload);
      return;
    }
    try {
      const payload = await loadFeeds();
      if (payload.instagram?.posts?.length) {
        cache = { at: Date.now(), payload };
      }
      res.json(payload);
    } catch (error) {
      console.error(error);
      res.status(502).json({
        ok: false,
        message: 'Social feeds are unavailable right now.',
      });
    }
  });

  return router;
}
