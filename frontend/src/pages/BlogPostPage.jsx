import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import Seo from '../components/Seo';
import './BlogPostPage.css';

const API_BASE = import.meta.env.DEV ? '' : import.meta.env.VITE_API_BASE_URL || '';

export default function BlogPostPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [related, setRelated] = useState([]);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');

    Promise.all([
      fetch(`${API_BASE}/api/blog/posts/${slug}`).then((response) => response.json()),
      fetch(`${API_BASE}/api/blog/posts`).then((response) => response.json()),
    ])
      .then(([detail, list]) => {
        if (cancelled) return;
        if (!detail?.ok || !detail.post) {
          setStatus('missing');
          return;
        }
        setPost(detail.post);
        const others = Array.isArray(list.posts) ? list.posts : [];
        setRelated(
          others.filter((item) => item.category === detail.post.category && item.slug !== detail.post.slug),
        );
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('missing');
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (status === 'missing') return <Navigate to="/blogs" replace />;
  if (status !== 'ready' || !post) {
    return (
      <article className="blog-post">
        <div className="container blog-post__inner">
          <p className="blog-post__date">Loading story…</p>
        </div>
      </article>
    );
  }

  return (
    <>
      <Seo title={post.title} description={post.excerpt} />
      <article className="blog-post">
        <div className="container blog-post__inner">
          <p className="blog-post__back">
            <Link to="/blogs">All blogs</Link>
            <span aria-hidden="true">/</span>
            <Link to={`/blogs?category=${post.category}`}>{post.categoryLabel}</Link>
          </p>
          <p className="blog-post__kicker">{post.categoryLabel}</p>
          <h1>{post.title}</h1>
          <p className="blog-post__date">
            <time>{post.date}</time>
          </p>
          <img src={post.image} alt={post.imageAlt} />
          <div className="blog-post__body" dangerouslySetInnerHTML={{ __html: post.body }} />
        </div>
      </article>

      {related.length > 0 && (
        <section className="blog-related" aria-labelledby="related-heading">
          <div className="container">
            <h2 id="related-heading">More in {post.categoryLabel}</h2>
            <div className="blog-related__grid">
              {related.map((item) => (
                <article key={item.slug}>
                  <Link to={`/blogs/${item.slug}`}>
                    <img src={item.image} alt={item.imageAlt} />
                    <div>
                      <time>{item.date}</time>
                      <h3>{item.title}</h3>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
