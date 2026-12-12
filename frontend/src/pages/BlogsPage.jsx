import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Seo from '../components/Seo';
import { useBlogFeed } from '../hooks/useBlogFeed';
import './BlogsPage.css';

export default function BlogsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'all';
  const { posts, categories, ready } = useBlogFeed();

  const groups = useMemo(() => {
    const selected = categories.filter(
      (category) => activeCategory === 'all' || category.id === activeCategory,
    );

    return selected
      .map((category) => ({
        ...category,
        posts: posts.filter((post) => post.category === category.id),
      }))
      .filter((category) => category.posts.length > 0);
  }, [activeCategory, categories, posts]);

  function selectCategory(categoryId) {
    if (categoryId === 'all') {
      setSearchParams({});
      return;
    }
    setSearchParams({ category: categoryId });
  }

  return (
    <>
      <Seo
        title="Blogs"
        description="Leadership, training, events, and wellness stories from Team Royal Victory Dream Riders."
      />
      <PageHero
        eyebrow="Blogs"
        title="Stories from the field"
        text="Leadership notes, training lessons, gatherings, and wellness conversations from Team Royal Victory."
      />

      <section className="blogs section" aria-labelledby="blogs-heading">
        <div className="container">
          <h2 id="blogs-heading" className="visually-hidden">
            Blog posts
          </h2>

          <div className="blog-filters" role="toolbar" aria-label="Blog categories">
            <button
              type="button"
              className={activeCategory === 'all' ? 'is-active' : ''}
              aria-pressed={activeCategory === 'all'}
              onClick={() => selectCategory('all')}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className={activeCategory === category.id ? 'is-active' : ''}
                aria-pressed={activeCategory === category.id}
                onClick={() => selectCategory(category.id)}
              >
                {category.name}
              </button>
            ))}
          </div>

          {!ready ? <p className="blogs__empty">Loading stories…</p> : null}
          {ready && groups.length === 0 ? (
            <p className="blogs__empty">Published stories will appear here.</p>
          ) : null}

          {groups.map((group) => (
            <div key={group.id} className="blog-group">
              <div className="blog-group__head">
                <h3>{group.name}</h3>
                <p>
                  {group.posts.length} {group.posts.length === 1 ? 'story' : 'stories'}
                </p>
              </div>
              <div className="blog-grid">
                {group.posts.map((post) => (
                  <article key={post.slug} className="blog-card">
                    <Link to={`/blogs/${post.slug}`}>
                      <img src={post.image} alt={post.imageAlt} />
                      <div className="blog-card__body">
                        <p className="blog-card__meta">
                          <span>{group.name}</span>
                          <time>{post.date}</time>
                        </p>
                        <h4>{post.title}</h4>
                        <p>{post.excerpt}</p>
                        <span className="blog-card__more">Read the story</span>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
