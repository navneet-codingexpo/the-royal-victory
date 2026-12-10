import { useEffect, useId, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import Logo from './Logo';
import SocialLinks from './SocialLinks';
import { brand } from '../content/brand';
import {
  contactNav,
  mainNav,
  moreNav,
  primaryNav,
} from '../content/navigation';
import { productsContent } from '../content/products';
import './Header.css';

const PRODUCTS_PATH = '/products-wellness';
const productCategoryColumns = productsContent.categoryMenu.columns;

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
  const [moreOpen, setMoreOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const location = useLocation();
  const menuId = useId();
  const moreId = useId();
  const productsMenuId = useId();
  const toggleRef = useRef(null);
  const panelRef = useRef(null);
  const moreRef = useRef(null);
  const moreButtonRef = useRef(null);
  const productsRef = useRef(null);
  const productsCloseTimer = useRef(null);

  const phoneHref = brand.contact.phone
    ? `tel:${brand.contact.phone.replace(/[^\d+]/g, '')}`
    : '';

  const moreIsActive = moreNav.some((item) => item.path === location.pathname);

  const clearProductsClose = () => {
    if (productsCloseTimer.current) {
      window.clearTimeout(productsCloseTimer.current);
      productsCloseTimer.current = null;
    }
  };

  const openProductsMenu = () => {
    clearProductsClose();
    setMoreOpen(false);
    setProductsOpen(true);
  };

  const scheduleCloseProductsMenu = () => {
    clearProductsClose();
    productsCloseTimer.current = window.setTimeout(() => {
      setProductsOpen(false);
    }, 140);
  };

  useEffect(() => {
    setOpen(false);
    setMoreOpen(false);
    setProductsOpen(false);
  }, [location.pathname]);

  useEffect(
    () => () => {
      clearProductsClose();
    },
    [],
  );

  useEffect(() => {
    if (!moreOpen && !productsOpen) return undefined;

    const onPointerDown = (event) => {
      if (moreOpen && !moreRef.current?.contains(event.target)) {
        setMoreOpen(false);
      }
      if (productsOpen && !productsRef.current?.contains(event.target)) {
        setProductsOpen(false);
      }
    };

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (productsOpen) setProductsOpen(false);
        if (moreOpen) {
          setMoreOpen(false);
          moreButtonRef.current?.focus();
        }
      }
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [moreOpen, productsOpen]);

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

  return (
    <header className="site-header">
      <div className="site-header__top">
        <div className="container site-header__top-inner">
          <SocialLinks className="site-header__social" />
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
                <span aria-hidden="true">✉</span>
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
                          setMoreOpen(false);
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

              <li className="site-header__more" ref={moreRef}>
                <button
                  ref={moreButtonRef}
                  type="button"
                  className={`site-header__link site-header__more-btn${
                    moreOpen || moreIsActive ? ' is-active' : ''
                  }`}
                  aria-expanded={moreOpen}
                  aria-controls={moreId}
                  aria-haspopup="true"
                  onClick={() => {
                    setProductsOpen(false);
                    setMoreOpen((value) => !value);
                  }}
                >
                  More
                  <span className="site-header__chevron" aria-hidden="true" />
                </button>
                <ul
                  id={moreId}
                  className={`site-header__dropdown${moreOpen ? ' is-open' : ''}`}
                  hidden={!moreOpen}
                >
                  {moreNav.map((item) => (
                    <li key={item.path}>
                      <NavLink
                        to={item.path}
                        className={({ isActive }) =>
                          `site-header__dropdown-link${isActive ? ' is-active' : ''}`
                        }
                      >
                        {item.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </li>
            </ul>

            <NavLink to={contactNav.path} className="site-header__cta">
              {contactNav.label}
            </NavLink>
          </nav>

          <button
            ref={toggleRef}
            type="button"
            className="site-header__toggle"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((value) => !value)}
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
                  <span className="site-header__mobile-link site-header__mobile-link--label">
                    {item.label}
                  </span>
                  <ul className="site-header__mobile-sub">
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
