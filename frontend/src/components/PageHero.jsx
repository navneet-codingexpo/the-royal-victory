import './PageHero.css';

export default function PageHero({ eyebrow, title, text }) {
  return (
    <section className="page-hero" aria-labelledby="page-hero-heading">
      <div className="container page-hero__inner">
        {eyebrow && <p className="page-hero__eyebrow">{eyebrow}</p>}
        <h1 id="page-hero-heading">{title}</h1>
        {text && <p className="page-hero__text">{text}</p>}
      </div>
    </section>
  );
}
