import { Link, Navigate, useParams } from 'react-router-dom';
import Seo from '../components/Seo';
import { getBlogPost, getCategory, postsInCategory } from '../content/blogs';
import './BlogPostPage.css';

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = getBlogPost(slug);

  if (!post) {
    return <Navigate to="/blogs" replace />;
  }

  const category = getCategory(post.category);
  const related = postsInCategory(post.category).filter((item) => item.slug !== post.slug);

  return (
    <>
      <Seo title={post.title} description={post.excerpt} />
      <article className="blog-post">
        <div className="container blog-post__inner">
          <p className="blog-post__back">
            <Link to="/blogs">All blogs</Link>
            <span aria-hidden="true">/</span>
            <Link to={`/blogs?category=${post.category}`}>{category?.label}</Link>
          </p>
          <p className="blog-post__kicker">{category?.label}</p>
          <h1>{post.title}</h1>
          <p className="blog-post__date">
            <time>{post.date}</time>
          </p>
          <img src={post.image} alt={post.imageAlt} />
          {post.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </article>

      {related.length > 0 && (
        <section className="blog-related" aria-labelledby="related-heading">
          <div className="container">
            <h2 id="related-heading">More in {category?.label}</h2>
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
