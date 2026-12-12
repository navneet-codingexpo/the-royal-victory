import { useEffect, useRef, useState } from 'react';
import SectionHeading from './SectionHeading';

const INSTAGRAM_URL = 'https://www.instagram.com/teamroyalvictory';
const YOUTUBE_URL = 'https://www.youtube.com/@TeamRoyalVictoryDreamRiders';

function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function FacebookMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M14.5 8.5V6.8c0-.7.5-1 1.2-1H17V3h-2.1C12.2 3 11 4.4 11 6.6v1.9H9v2.7h2V21h3.5v-9.8h2.3l.4-2.7h-2.7z"
      />
    </svg>
  );
}

function InstagramMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm8 1.8H8A3.2 3.2 0 0 0 4.8 8v8A3.2 3.2 0 0 0 8 19.2h8a3.2 3.2 0 0 0 3.2-3.2V8A3.2 3.2 0 0 0 16 4.8zM12 8.2A3.8 3.8 0 1 1 8.2 12 3.8 3.8 0 0 1 12 8.2zm0 1.6A2.2 2.2 0 1 0 14.2 12 2.2 2.2 0 0 0 12 9.8zm4.35-2.55a.95.95 0 1 1-.95.95.95.95 0 0 1 .95-.95z"
      />
    </svg>
  );
}

function YouTubeMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M22 12.2s0-3.1-.4-4.4a2.8 2.8 0 0 0-2-2C18 5.4 12 5.4 12 5.4s-6 0-7.6.4a2.8 2.8 0 0 0-2 2C2 9.1 2 12.2 2 12.2s0 3.1.4 4.4a2.8 2.8 0 0 0 2 2c1.6.4 7.6.4 7.6.4s6 0 7.6-.4a2.8 2.8 0 0 0 2-2c.4-1.3.4-4.4.4-4.4zM10 15.5v-6.6l5.2 3.3z"
      />
    </svg>
  );
}

function FacebookFeed({ url }) {
  const frameRef = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const node = frameRef.current;
    if (!node) return undefined;

    const measure = () => {
      const next = Math.max(180, Math.min(500, Math.floor(node.clientWidth)));
      setWidth((current) => (current === next ? current : next));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="social-panel__facebook" ref={frameRef}>
      {width > 0 ? (
        <iframe
          key={width}
          title="Team Royal Victory Dream Riders Facebook feed"
          src={`https://www.facebook.com/plugins/page.php?locale=en_US&href=${encodeURIComponent(url)}&tabs=timeline&width=${width}&height=680&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false`}
          width={width}
          height="680"
          loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : null}
    </div>
  );
}

export default function SocialFeeds({ facebookUrl }) {
  const [feeds, setFeeds] = useState(null);

  useEffect(() => {
    let active = true;
    fetch('/api/social')
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (active && data?.ok) setFeeds(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const instagram = feeds?.instagram;
  const youtube = feeds?.youtube;
  const instagramPosts = instagram?.posts?.filter((post) => post.thumbnail) || [];
  const youtubePosts = youtube?.posts || [];

  return (
    <section className="section social-stage" aria-labelledby="social-stage-heading">
      <div className="container">
        <SectionHeading
          id="social-stage-heading"
          align="center"
          eyebrow="Social"
          title="Latest from our channels"
          intro="Recent posts from Facebook, Instagram, and YouTube."
        />
        <div className="social-stage__grid">
          {facebookUrl && (
            <article className="social-panel social-panel--facebook">
              <header className="social-panel__bar">
                <span className="social-panel__mark social-panel__mark--facebook">
                  <FacebookMark />
                </span>
                <div>
                  <p className="social-panel__name">Facebook</p>
                  <p className="social-panel__meta">Dream Riders</p>
                </div>
                <a className="social-panel__open" href={facebookUrl} target="_blank" rel="noreferrer">
                  Open
                </a>
              </header>
              <FacebookFeed url={facebookUrl} />
            </article>
          )}

            <article className="social-panel social-panel--instagram">
              <header className="social-panel__bar">
                <span className="social-panel__mark social-panel__mark--instagram">
                  <InstagramMark />
                </span>
                <div>
                  <p className="social-panel__name">Instagram</p>
                  <p className="social-panel__meta">
                    {instagram?.name && instagram.name !== 'Instagram'
                      ? instagram.name
                      : '@teamroyalvictory'}
                  </p>
                </div>
                <a
                  className="social-panel__open"
                  href={instagram?.url || INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open
                </a>
              </header>
              {instagramPosts.length > 0 ? (
                <div className="social-ig">
                  {instagramPosts.map((post) => (
                    <a key={post.id} className="social-ig__tile" href={post.url} target="_blank" rel="noreferrer">
                      <img
                        src={post.thumbnail}
                        alt={post.caption || 'Instagram post'}
                      />
                      {post.kind === 'reel' && <span className="social-ig__play" aria-hidden="true" />}
                    </a>
                  ))}
                </div>
              ) : (
                <a
                  className="social-ig-empty"
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="social-ig-empty__glyph" aria-hidden="true">
                    <InstagramMark />
                  </span>
                  <span>
                    <strong>@teamroyalvictory</strong>
                    <em>Open the profile for the latest posts.</em>
                  </span>
                </a>
              )}
            </article>

            <article className="social-panel social-panel--youtube">
              <header className="social-panel__bar">
                <span className="social-panel__mark social-panel__mark--youtube">
                  <YouTubeMark />
                </span>
                <div>
                  <p className="social-panel__name">YouTube</p>
                  <p className="social-panel__meta">{youtube?.name || '@TeamRoyalVictoryDreamRiders'}</p>
                </div>
                <a
                  className="social-panel__open"
                  href={youtube?.url || YOUTUBE_URL}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open
                </a>
              </header>
              <ul className="social-yt">
                {youtubePosts.map((video) => (
                  <li key={video.id}>
                    <a className="social-yt__item" href={video.url} target="_blank" rel="noreferrer">
                      <span className="social-yt__thumb">
                        <img src={`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`} alt="" />
                        <span className="social-yt__play" aria-hidden="true" />
                      </span>
                      <span className="social-yt__copy">
                        <strong>{video.title}</strong>
                        <em>{formatDate(video.published)}</em>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </article>
        </div>
      </div>
    </section>
  );
}
