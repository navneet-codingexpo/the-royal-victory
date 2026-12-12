import json
import re
import time
import urllib.request

INSTAGRAM_URL = "https://www.instagram.com/teamroyalvictory"
INSTAGRAM_HANDLE = "teamroyalvictory"
YOUTUBE_URL = "https://www.youtube.com/@TeamRoyalVictoryDreamRiders"
YOUTUBE_CHANNEL_ID = "UCN0D013Wx_KPftCbBQZAPIQ"
CACHE_SECONDS = 15 * 60

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "none",
    "Sec-Fetch-User": "?1",
    "Upgrade-Insecure-Requests": "1",
}

_cache = {"at": 0, "payload": None, "media": {}}


def fetch_bytes(url):
    request = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(request, timeout=12) as response:
        return response.read()


def decode_xml(value):
    return (
        (value or "")
        .replace("&amp;", "&")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&quot;", '"')
        .replace("&#39;", "'")
        .replace("&apos;", "'")
        .strip()
    )


def parse_youtube(xml):
    name_match = re.search(r"<name>([^<]*)</name>", xml)
    posts = []
    for entry in xml.split("<entry>")[1:5]:
        video_id = re.search(r"<yt:videoId>([^<]+)</yt:videoId>", entry)
        if not video_id:
            continue
        video_id = video_id.group(1)
        title = re.search(r"<title>([^<]*)</title>", entry)
        published = re.search(r"<published>([^<]+)</published>", entry)
        posts.append(
            {
                "id": video_id,
                "title": decode_xml(title.group(1) if title else ""),
                "published": published.group(1) if published else "",
                "thumbnail": f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg",
                "url": f"https://www.youtube.com/watch?v={video_id}",
            }
        )
    name = decode_xml(name_match.group(1) if name_match else "") or "YouTube"
    return {"url": YOUTUBE_URL, "name": name, "posts": posts}


def unescape_json(value):
    return json.loads(f'"{value}"')


def parse_instagram(html):
    posts = []
    seen = set()
    media = {}
    for part in html.split('"code":"')[1:]:
        id_match = re.match(r"([A-Za-z0-9_-]+)\"", part)
        if not id_match:
            continue
        post_id = id_match.group(1)
        if post_id in seen:
            continue
        window = part[:4000]
        caption_match = re.search(r'"caption":\{"text":"((?:\\.|[^"\\])*)"', window)
        image_match = re.search(r'"display_uri":"((?:\\.|[^"\\])*)"', window)
        if not image_match:
            continue
        try:
            caption = unescape_json(caption_match.group(1)) if caption_match else ""
            image = unescape_json(image_match.group(1))
        except json.JSONDecodeError:
            continue
        if not image.startswith("https://") or "cdninstagram.com" not in image:
            continue
        reel = '"product_type":"clips"' in window
        seen.add(post_id)
        media[post_id] = image
        posts.append(
            {
                "id": post_id,
                "caption": re.sub(r"\s+", " ", caption).strip()[:180],
                "thumbnail": f"/api/social?media={post_id}",
                "url": f"https://www.instagram.com/{'reel' if reel else 'p'}/{post_id}/",
                "kind": "reel" if reel else "post",
            }
        )
        if len(posts) >= 4:
            break

    title_match = re.search(r"<title>([^<]*)</title>", html)
    title = title_match.group(1) if title_match else ""
    name = title.split("(")[0].replace("&amp;", "&").replace("&#064;", "@").strip()
    return (
        {
            "url": INSTAGRAM_URL,
            "handle": INSTAGRAM_HANDLE,
            "name": name or "Instagram",
            "available": len(posts) > 0,
            "posts": posts,
        },
        media,
    )


def empty_instagram():
    return {
        "url": INSTAGRAM_URL,
        "handle": INSTAGRAM_HANDLE,
        "name": "Instagram",
        "available": False,
        "posts": [],
    }


def load():
    now = time.time()
    if _cache["payload"] and now - _cache["at"] < CACHE_SECONDS:
        return _cache["payload"]

    try:
        instagram, media = parse_instagram(fetch_bytes(INSTAGRAM_URL).decode("utf-8", "ignore"))
    except Exception:
        instagram, media = empty_instagram(), {}

    try:
        youtube = parse_youtube(
            fetch_bytes(
                f"https://www.youtube.com/feeds/videos.xml?channel_id={YOUTUBE_CHANNEL_ID}"
            ).decode("utf-8", "ignore")
        )
    except Exception:
        youtube = {"url": YOUTUBE_URL, "name": "YouTube", "posts": []}

    payload = {"ok": True, "instagram": instagram, "youtube": youtube}
    if instagram["posts"]:
        _cache["at"] = now
        _cache["payload"] = payload
        _cache["media"] = media
    return payload


def media_for(code):
    if not re.fullmatch(r"[A-Za-z0-9_-]{5,20}", code or ""):
        return None
    load()
    image_url = _cache["media"].get(code)
    if not image_url:
        return None
    return fetch_bytes(image_url)


from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlparse


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        try:
            code = (parse_qs(urlparse(self.path).query).get("media") or [None])[0]
            if code:
                image = media_for(code)
                if not image:
                    self.send_response(404)
                    self.end_headers()
                    return
                content_type = "image/jpeg"
                if image.startswith(b"\x89PNG"):
                    content_type = "image/png"
                elif image.startswith(b"RIFF"):
                    content_type = "image/webp"
                self.send_response(200)
                self.send_header("Content-Type", content_type)
                self.send_header("Cache-Control", "public, max-age=3600")
                self.end_headers()
                self.wfile.write(image)
                return

            body = json.dumps(load()).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "public, max-age=300")
            self.end_headers()
            self.wfile.write(body)
        except Exception as error:
            message = json.dumps({"ok": False, "message": str(error)}).encode("utf-8")
            self.send_response(500)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.end_headers()
            self.wfile.write(message)
