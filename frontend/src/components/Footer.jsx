import { Link } from 'react-router-dom';
import Button from './Button';
import Logo from './Logo';
import SocialLinks from './SocialLinks';
import { brand } from '../content/brand';
import { mainNav } from '../content/navigation';
import './Footer.css';

export default function Footer() {
  const year = new Date().getFullYear();
  const phoneHref = brand.contact.phone
    ? `tel:${brand.contact.phone.replace(/[^\d+]/g, '')}`
    : '';

  const exploreLeft = mainNav.slice(0, 5);
  const exploreRight = mainNav.slice(5);

  return (
    <footer className="site-footer">
      <div className="site-footer__cta-band">
        <div className="container site-footer__cta-inner">
          <div>
            <p className="site-footer__cta-eyebrow">Stay connected</p>
            <h2 className="site-footer__cta-title">
              Ready to grow with The Royal Victory?
            </h2>
            <p className="site-footer__cta-text">
              Reach out for learning pathways, team introductions, or upcoming
              sessions.
            </p>
          </div>
          <Button to="/contact" size="lg" className="site-footer__cta-btn">
            Contact Us
          </Button>
        </div>
      </div>

      <div className="container site-footer__main">
        <div className="site-footer__brand">
          <Logo tone="on-dark" />
          <p className="site-footer__blurb">{brand.supportingLine}</p>
          <p className="site-footer__follow">Follow us</p>
          <SocialLinks className="site-footer__social" />
        </div>

        <div className="site-footer__explore">
          <div className="site-footer__explore-grid">
            <div>
              <h2 className="site-footer__heading">Explore</h2>
              <ul className="site-footer__list">
                {exploreLeft.map((item) => (
                  <li key={item.path}>
                    <Link to={item.path}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="site-footer__heading">Others</h2>
              <ul className="site-footer__list">
                {exploreRight.map((item) => (
                  <li key={item.path}>
                    <Link to={item.path}>{item.label}</Link>
                  </li>
                ))}
                <li>
                  <Link to="/login">Login</Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="site-footer__connect">
          <h2 className="site-footer__heading">Connect</h2>
          <ul className="site-footer__contact-list">
            {brand.contact.phone && (
              <li>
                <span className="site-footer__contact-label">Phone</span>
                <a href={phoneHref}>{brand.contact.phone}</a>
              </li>
            )}
            {brand.contact.email && (
              <li>
                <span className="site-footer__contact-label">Email</span>
                <a href={`mailto:${brand.contact.email}`}>
                  {brand.contact.email}
                </a>
              </li>
            )}
            {brand.contact.addressLines?.length > 0 && (
              <li className="site-footer__address">
                <span className="site-footer__contact-label">
                  {brand.contact.addressLabel || 'Address'}
                </span>
                {brand.contact.addressCompany && (
                  <strong className="site-footer__address-company">
                    {brand.contact.addressCompany}
                  </strong>
                )}
                <address>
                  {brand.contact.addressLines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </address>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="site-footer__bottom">
        <div className="container site-footer__bottom-inner">
          <p>
            © {year} {brand.name}. All rights reserved.
          </p>
          <p className="site-footer__credit">
            Design & Developed By{' '}
            <a
              href="https://codingexpo.org/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Coding Expo
            </a>
          </p>
          <p className="site-footer__pillars">
            Education · Training · Community
          </p>
        </div>
      </div>
    </footer>
  );
}
