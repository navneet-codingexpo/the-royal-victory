import { useMemo, useState } from 'react';
import Button from '../components/Button';
import Card from '../components/Card';
import SectionHeading from '../components/SectionHeading';
import Seo from '../components/Seo';
import SocialLinks from '../components/SocialLinks';
import { brand, hasContactDetails } from '../content/brand';
import { contactContent } from '../content/contact';
import { TEN_DIGIT_MOBILE, tenDigitMobile } from '../utils/mobile';
import '../components/PageHero.css';
import './ContactPage.css';

const API_BASE = import.meta.env.DEV ? '' : import.meta.env.VITE_API_BASE_URL || '';

const initialForm = {
  name: '',
  email: '',
  phone: '',
  enquiryType: 'contact-team',
  message: '',
};

function validateClient(values) {
  const errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const phone = values.phone.trim();
  const message = values.message.trim();

  if (name.length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  } else if (name.length > 100) {
    errors.name = 'Name must be 100 characters or fewer.';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (phone && !TEN_DIGIT_MOBILE.test(tenDigitMobile(phone))) {
    errors.phone = 'Please enter a 10-digit mobile number.';
  }

  if (!contactContent.form.enquiryOptions.some((o) => o.value === values.enquiryType)) {
    errors.enquiryType = 'Please select a valid enquiry type.';
  }

  if (message.length < 10) {
    errors.message = 'Please share a message of at least 10 characters.';
  } else if (message.length > 2000) {
    errors.message = 'Message must be 2000 characters or fewer.';
  }

  return errors;
}

export default function ContactPage() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [serverMessage, setServerMessage] = useState('');
  const [submittedOnce, setSubmittedOnce] = useState(false);

  const showContactBlock = hasContactDetails();

  const statusRegion = useMemo(() => {
    if (status === 'success') {
      return {
        className: 'form-alert form-alert--success',
        title: contactContent.form.successTitle,
        text: serverMessage,
      };
    }
    if (status === 'error') {
      return {
        className: 'form-alert form-alert--error',
        title: contactContent.form.errorTitle,
        text: serverMessage,
      };
    }
    return null;
  }, [status, serverMessage]);

  function handleChange(event) {
    const { name, value } = event.target;
    const nextValue = name === 'phone' ? tenDigitMobile(value) : value;
    setForm((prev) => ({ ...prev, [name]: nextValue }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (status === 'submitting' || submittedOnce) return;

    const clientErrors = validateClient(form);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length) {
      setStatus('error');
      setServerMessage('Please correct the highlighted fields and try again.');
      return;
    }

    setStatus('submitting');
    setServerMessage('');

    try {
      const response = await fetch(`${API_BASE}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: tenDigitMobile(form.phone),
          enquiryType: form.enquiryType,
          message: form.message.trim(),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (Array.isArray(data.errors)) {
          const fieldErrors = {};
          data.errors.forEach((item) => {
            if (item.field) fieldErrors[item.field] = item.message;
          });
          setErrors(fieldErrors);
        }
        setStatus('error');
        setServerMessage(
          data.message ||
            'Something went wrong while sending your message. Please try again.',
        );
        return;
      }

      setStatus('success');
      setServerMessage(data.message || 'Thank you. Your message has been received.');
      setSubmittedOnce(true);
      setForm(initialForm);
      setErrors({});
    } catch {
      setStatus('error');
      setServerMessage(
        'Unable to reach the server. Please confirm the API is running and try again.',
      );
    }
  }

  return (
    <>
      <Seo
        title="Contact Us"
        description="Contact The Royal Victory for team enquiries, introductions, joining opportunities, or support."
      />

      <section className="page-hero" aria-labelledby="contact-heading">
        <div className="container page-hero__inner">
          <p className="page-hero__eyebrow">Contact</p>
          <h1 id="contact-heading">{contactContent.pageIntro.title}</h1>
          <p className="page-hero__text">{contactContent.pageIntro.text}</p>
        </div>
      </section>

      <section className="section" aria-labelledby="pathways-heading">
        <div className="container">
          <SectionHeading
            id="pathways-heading"
            title="How can we help?"
            intro="Pick the pathway that best matches your enquiry, then send one message below."
          />
          <div className="pathways-grid">
            {contactContent.pathways.map((item) => (
              <Card key={item.id} title={item.title}>
                <p>{item.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="details-heading">
        <div className="container contact-layout">
          <aside className="contact-aside" aria-labelledby="details-heading">
            <SectionHeading id="details-heading" title="Reach us directly" />
            {showContactBlock ? (
              <dl className="contact-details">
                {brand.contact.email && (
                  <div>
                    <dt>Email</dt>
                    <dd>
                      <a href={`mailto:${brand.contact.email}`}>
                        {brand.contact.email}
                      </a>
                    </dd>
                  </div>
                )}
                {brand.contact.phone && (
                  <div>
                    <dt>Phone</dt>
                    <dd>
                      <a href={`tel:${brand.contact.phone.replace(/\s+/g, '')}`}>
                        {brand.contact.phone}
                      </a>
                    </dd>
                  </div>
                )}
                {brand.contact.whatsapp && (
                  <div>
                    <dt>WhatsApp</dt>
                    <dd>
                      <a
                        href={
                          brand.contact.whatsapp.startsWith('http')
                            ? brand.contact.whatsapp
                            : `https://wa.me/${brand.contact.whatsapp.replace(/\D/g, '')}`
                        }
                        target="_blank"
                        rel="noreferrer"
                      >
                        Message on WhatsApp
                      </a>
                    </dd>
                  </div>
                )}
                {brand.contact.addressLines?.length > 0 && (
                  <div>
                    <dt>{brand.contact.addressLabel || 'Address'}</dt>
                    <dd>
                      {brand.contact.addressCompany && (
                        <strong className="contact-address-company">
                          {brand.contact.addressCompany}
                        </strong>
                      )}
                      {brand.contact.addressLines.map((line) => (
                        <span key={line} className="contact-address-line">
                          {line}
                        </span>
                      ))}
                    </dd>
                  </div>
                )}
                {brand.contact.hours && (
                  <div>
                    <dt>Hours</dt>
                    <dd>{brand.contact.hours}</dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="contact-aside__notice">
                {contactContent.unconfiguredNotice}
              </p>
            )}

            <div className="contact-aside__highlight">
              <p className="contact-aside__label">
                {contactContent.reachUs.panIndiaTitle}
              </p>
              <p>{contactContent.reachUs.panIndiaText}</p>
              <Button
                to="/events-media"
                variant="secondary"
                size="sm"
                className="btn--on-dark"
              >
                View events
              </Button>
            </div>

            <div className="contact-aside__social">
              <p className="contact-aside__label">
                {contactContent.reachUs.socialLabel}
              </p>
              <SocialLinks className="social-links--on-light" />
            </div>
          </aside>

          <div className="contact-form-panel">
            <SectionHeading
              title={contactContent.form.title}
              intro={contactContent.form.intro}
            />

            {statusRegion && (
              <div
                className={statusRegion.className}
                role="status"
                aria-live="polite"
              >
                <strong>{statusRegion.title}</strong>
                <p>{statusRegion.text}</p>
              </div>
            )}

            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="name">
                    Full name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={form.name}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                    disabled={submittedOnce}
                  />
                  {errors.name && (
                    <p id="name-error" className="field-error">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="email">
                    Email <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    disabled={submittedOnce}
                  />
                  {errors.email && (
                    <p id="email-error" className="field-error">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="phone">Phone (optional)</label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    value={tenDigitMobile(form.phone)}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'phone-error' : undefined}
                    disabled={submittedOnce}
                  />
                  {errors.phone && (
                    <p id="phone-error" className="field-error">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="enquiryType">
                    Enquiry type <span aria-hidden="true">*</span>
                  </label>
                  <select
                    id="enquiryType"
                    name="enquiryType"
                    required
                    value={form.enquiryType}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.enquiryType)}
                    aria-describedby={
                      errors.enquiryType ? 'enquiryType-error' : undefined
                    }
                    disabled={submittedOnce}
                  >
                    {contactContent.form.enquiryOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {errors.enquiryType && (
                    <p id="enquiryType-error" className="field-error">
                      {errors.enquiryType}
                    </p>
                  )}
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="message">
                  Message <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows="4"
                  required
                  value={form.message}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'message-error' : undefined}
                  disabled={submittedOnce}
                />
                {errors.message && (
                  <p id="message-error" className="field-error">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="form-actions">
                <Button
                  type="submit"
                  size="lg"
                  disabled={status === 'submitting' || submittedOnce}
                >
                  {status === 'submitting'
                    ? 'Sending…'
                    : submittedOnce
                      ? 'Message sent'
                      : 'Send message'}
                </Button>
                {submittedOnce && (
                  <p className="form-hint">
                    To send another enquiry, refresh the page after a few minutes.
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
