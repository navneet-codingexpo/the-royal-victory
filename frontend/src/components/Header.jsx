import { useEffect, useId, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import Logo from './Logo';
import SocialLinks from './SocialLinks';
import { brand } from '../content/brand';
import { joinNav, mainNav, primaryNav } from '../content/navigation';
import { productsContent } from '../content/products';
import { successContent } from '../content/success';
import './Header.css';

const PRODUCTS_PATH = '/products-wellness';
const SUCCESS_PATH = '/success-recognition';
const productCategoryColumns = productsContent.categoryMenu.columns;
const recognitionLinks = successContent.championGroups.map((group) => ({
  id: group.id,
  label: group.title,
  path: `${SUCCESS_PATH}#${group.id}`,
}));

function ProductCategoryLabel({ item }) {
  if (item.href) {
    return (
      <a
        className="site-header__mega-link"
        href={item.href}
        target="_blank"
        rel="noreferrer"
      >
        {item.label}
      </a>
    );
  }

  return (
    <span className="site-header__mega-item" aria-disabled="true">
      {item.label}
    </span>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [productsMobileOpen, setProductsMobileOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [successMobileOpen, setSuccessMobileOpen] = useState(false);
  const location = useLocation();
  const menuId = useId();
  const productsMenuId = useId();
  const productsMobileMenuId = useId();
  const successMenuId = useId();
  const successMobileMenuId = useId();
  const toggleRef = useRef(null);
  const panelRef = useRef(null);
  const productsRef = useRef(null);
  const successRef = useRef(null);
  const productsCloseTimer = useRef(null);
  const successCloseTimer = useRef(null);

  const phoneHref = brand.contact.phone
    ? `tel:${brand.contact.phone.replace(/[^\d+]/g, '')}`
    : '';

  const clearProductsClose = () => {
    if (productsCloseTimer.current) {
      window.clearTimeout(productsCloseTimer.current);
      productsCloseTimer.current = null;
    }
  };

  const clearSuccessClose = () => {
    if (successCloseTimer.current) {
      window.clearTimeout(successCloseTimer.current);
      successCloseTimer.current = null;
    }
  };

  const openProductsMenu = () => {
    clearProductsClose();
    clearSuccessClose();
    setSuccessOpen(false);
    setProductsOpen(true);
  };

  const openSuccessMenu = () => {
    clearSuccessClose();
    clearProductsClose();
    setProductsOpen(false);
    setSuccessOpen(true);
  };

  const scheduleCloseSuccessMenu = () => {
    clearSuccessClose();
    successCloseTimer.current = window.setTimeout(() => {
      setSuccessOpen(false);
    }, 140);
  };

  const scheduleCloseProductsMenu = () => {
    clearProductsClose();
    productsCloseTimer.current = window.setTimeout(() => {
      setProductsOpen(false);
    }, 140);
  };

  useEffect(() => {
    setOpen(false);
    setProductsOpen(false);
    setProductsMobileOpen(false);
    setSuccessOpen(false);
    setSuccessMobileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(
    () => () => {
      clearProductsClose();
      clearSuccessClose();
    },
    [],
  );

  useEffect(() => {
    if (!productsOpen && !successOpen) return undefined;

    const onPointerDown = (event) => {
      if (productsOpen && !productsRef.current?.contains(event.target)) {
        setProductsOpen(false);
      }
      if (successOpen && !successRef.current?.contains(event.target)) {
        setSuccessOpen(false);
      }
    };

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && productsOpen) {
        setProductsOpen(false);
      }
      if (event.key === 'Escape' && successOpen) {
        setSuccessOpen(false);
      }
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [productsOpen, successOpen]);

  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }

      if (event.key !== 'Tab' || !panelRef.current) return;

      const focusable = panelRef.current.querySelectorAll(
        'a[href], button:not([disabled])',
      );
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.querySelector('a[href]')?.focus();

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  function scrollMenuToTop(event) {
    const link = event.target.closest('a[href]');
    if (!link) return;
    const nextUrl = new URL(link.href, window.location.href);
    if (nextUrl.origin !== window.location.origin || nextUrl.hash) return;
    window.scrollTo(0, 0);
  }

  return (
    <header className="site-header" onClick={scrollMenuToTop}>
      <div className="site-header__top">
        <div className="container site-header__top-inner">
          <SocialLinks className="site-header__social" />
          <div className="site-header__awpl">
            <a
              className="site-header__awpl-btn"
              href={brand.awpl.login}
              target="_blank"
              rel="noreferrer"
            >
              AWPL Login
            </a>
            <a
              className="site-header__awpl-btn"
              href={brand.awpl.registration}
              target="_blank"
              rel="noreferrer"
            >
              AWPL Registration
            </a>
          </div>
          <div className="site-header__contact-group">
            {brand.contact.phone && (
              <a className="site-header__meta-link" href={phoneHref}>
                <span aria-hidden="true">☎</span>
                {brand.contact.phone}
              </a>
            )}
            {brand.contact.email && (
              <a
                className="site-header__meta-link"
                href={`mailto:${brand.contact.email}`}
              >
                <span className="site-header__mail-icon" aria-hidden="true">✉</span>
                {brand.contact.email}
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="site-header__main">
        <div className="container site-header__inner">
          <Logo />

          <nav className="site-header__desktop" aria-label="Primary">
            <ul className="site-header__list">
              {primaryNav.map((item) => {
                if (item.path === PRODUCTS_PATH) {
                  return (
                    <li
                      key={item.path}
                      className="site-header__products"
                      ref={productsRef}
                      onMouseEnter={openProductsMenu}
                      onMouseLeave={scheduleCloseProductsMenu}
                    >
                      <button
                        type="button"
                        className={`site-header__link site-header__products-btn${
                          productsOpen ? ' is-active' : ''
                        }`}
                        aria-expanded={productsOpen}
                        aria-controls={productsMenuId}
                        aria-haspopup="true"
                        onClick={() => {
                          setProductsOpen((value) => !value);
                        }}
                        onFocus={openProductsMenu}
                      >
                        {item.label}
                        <span
                          className="site-header__chevron"
                          aria-hidden="true"
                        />
                      </button>

                      <div
                        id={productsMenuId}
                        className={`site-header__mega${
                          productsOpen ? ' is-open' : ''
                        }`}
                        hidden={!productsOpen}
                        onMouseEnter={openProductsMenu}
                        onMouseLeave={scheduleCloseProductsMenu}
                      >
                        <div className="site-header__mega-inner">
                          <div className="site-header__mega-grid">
                            {productCategoryColumns.map((column, index) => (
                              <ul
                                key={`products-col-${index}`}
                                className="site-header__mega-column"
                              >
                                {column.map((category) => (
                                  <li key={category.id}>
                                    <ProductCategoryLabel item={category} />
                                  </li>
                                ))}
                              </ul>
                            ))}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                }

                if (item.path === SUCCESS_PATH) {
                  return (
                    <li
                      key={item.path}
                      className="site-header__success"
                      ref={successRef}
                      onMouseEnter={openSuccessMenu}
                      onMouseLeave={scheduleCloseSuccessMenu}
                    >
                      <NavLink
                        to={item.path}
                        className={({ isActive }) =>
                          `site-header__link${isActive || successOpen ? ' is-active' : ''}`
                        }
                        aria-expanded={successOpen}
                        aria-controls={successMenuId}
                        aria-haspopup="true"
                        onFocus={openSuccessMenu}
                      >
                        {item.label}
                        <span className="site-header__chevron" aria-hidden="true" />
                      </NavLink>
                      <div
                        id={successMenuId}
                        className={`site-header__mega${successOpen ? ' is-open' : ''}`}
                        hidden={!successOpen}
                        onMouseEnter={openSuccessMenu}
                        onMouseLeave={scheduleCloseSuccessMenu}
                      >
                        <div className="site-header__mega-inner">
                          <ul className="site-header__mega-grid site-header__mega-grid--success">
                            {recognitionLinks.map((link) => (
                              <li key={link.id}>
                                <NavLink
                                  to={link.path}
                                  className={`site-header__mega-link${
                                    location.hash === `#${link.id}` ? ' is-active' : ''
                                  }`}
                                  onClick={() => setSuccessOpen(false)}
                                >
                                  {link.label}
                                </NavLink>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </li>
                  );
                }

                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `site-header__link${isActive ? ' is-active' : ''}`
                      }
                      end={item.path === '/'}
                    >
                      {item.label}
                    </NavLink>
                  </li>
                );
              })}

            </ul>

            <NavLink to={joinNav.path} className="site-header__cta">
              {joinNav.label}
            </NavLink>
          </nav>

          <button
            ref={toggleRef}
            type="button"
            className="site-header__toggle"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => {
              setOpen((value) => {
                if (value) {
                  setProductsMobileOpen(false);
                  setSuccessMobileOpen(false);
                }
                return !value;
              });
            }}
          >
            <span className="visually-hidden">
              {open ? 'Close menu' : 'Open menu'}
            </span>
            <span
              className={`site-header__burger ${open ? 'is-open' : ''}`}
              aria-hidden="true"
            >
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>

      <div
        className={`site-header__backdrop ${open ? 'is-open' : ''}`}
        hidden={!open}
        onClick={() => {
          setOpen(false);
          setProductsMobileOpen(false);
          setSuccessMobileOpen(false);
          toggleRef.current?.focus();
        }}
      />

      <div
        id={menuId}
        ref={panelRef}
        className={`site-header__panel ${open ? 'is-open' : ''}`}
        hidden={!open}
      >
        <div className="site-header__panel-head">
          <p className="site-header__panel-title">Menu</p>
          <button
            type="button"
            className="site-header__panel-close"
            onClick={() => {
              setOpen(false);
              setProductsMobileOpen(false);
              setSuccessMobileOpen(false);
              toggleRef.current?.focus();
            }}
          >
            Close
          </button>
        </div>

        <nav aria-label="Mobile primary">
          <ul className="site-header__mobile-list">
            {mainNav.map((item) =>
              item.path === PRODUCTS_PATH ? (
                <li key={item.path}>
                  <button
                    type="button"
                    className={`site-header__mobile-link site-header__mobile-toggle${
                      productsMobileOpen ? ' is-active' : ''
                    }`}
                    aria-expanded={productsMobileOpen}
                    aria-controls={productsMobileMenuId}
                    onClick={() => setProductsMobileOpen((value) => !value)}
                  >
                    {item.label}
                    <span className="site-header__chevron" aria-hidden="true" />
                  </button>
                  <ul
                    id={productsMobileMenuId}
                    className="site-header__mobile-sub"
                    hidden={!productsMobileOpen}
                  >
                    {productCategoryColumns.flat().map((category) => (
                      <li key={category.id}>
                        {category.href ? (
                          <a
                            href={category.href}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {category.label}
                          </a>
                        ) : (
                          <span>{category.label}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </li>
              ) : item.path === SUCCESS_PATH ? (
                <li key={item.path}>
                  <button
                    type="button"
                    className={`site-header__mobile-link site-header__mobile-toggle${
                      successMobileOpen ? ' is-active' : ''
                    }`}
                    aria-expanded={successMobileOpen}
                    aria-controls={successMobileMenuId}
                    onClick={() => setSuccessMobileOpen((value) => !value)}
                  >
                    {item.label}
                    <span className="site-header__chevron" aria-hidden="true" />
                  </button>
                  <ul
                    id={successMobileMenuId}
                    className="site-header__mobile-sub"
                    hidden={!successMobileOpen}
                  >
                    {recognitionLinks.map((link) => (
                      <li key={link.id}>
                        <NavLink to={link.path}>{link.label}</NavLink>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      `site-header__mobile-link${isActive ? ' is-active' : ''}`
                    }
                    end={item.path === '/'}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ),
            )}
          </ul>
          <NavLink
            to={joinNav.path}
            className={({ isActive }) =>
              `site-header__mobile-cta${isActive ? ' is-active' : ''}`
            }
          >
            {joinNav.label}
          </NavLink>
        </nav>

        <div className="site-header__panel-meta">
          {brand.contact.phone && (
            <a href={phoneHref}>{brand.contact.phone}</a>
          )}
          {brand.contact.email && (
            <a href={`mailto:${brand.contact.email}`}>{brand.contact.email}</a>
          )}
          <SocialLinks />
        </div>
      </div>
    </header>
  );
}
