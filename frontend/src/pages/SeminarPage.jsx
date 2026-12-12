import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../components/Button';
import Seo from '../components/Seo';
import { seminarContent } from '../content/seminar';
import { usePublishedEvents } from '../hooks/usePublishedEvents';
import { TEN_DIGIT_MOBILE, tenDigitMobile } from '../utils/mobile';
import '../components/PageHero.css';
import './ContactPage.css';
import './SeminarPage.css';

const API_BASE = import.meta.env.DEV ? '' : import.meta.env.VITE_API_BASE_URL || '';

const initialForm = {
  fullName: '',
  mobile: '',
  email: '',
  city: '',
  state: '',
  occupation: '',
  experience: '',
  focusArea: '',
  expectation: '',
  consent: false,
};

function formatSeminarDate(iso) {
  if (!iso) return '';
  const date = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function validateStep(step, values) {
  const errors = {};

  if (step === 0) {
    const name = values.fullName.trim();
    const mobile = tenDigitMobile(values.mobile);
    const email = values.email.trim();
    if (name.length < 2) errors.fullName = 'Please enter your full name.';
    if (!TEN_DIGIT_MOBILE.test(mobile)) {
      errors.mobile = 'Please enter a 10-digit mobile number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (values.city.trim().length < 2) errors.city = 'Please enter your city.';
    if (values.state.trim().length < 2) errors.state = 'Please enter your state.';
  }

  if (step === 1) {
    if (!values.occupation) errors.occupation = 'Please select your current occupation.';
    if (!values.experience) {
      errors.experience = 'Please select your direct selling experience.';
    }
  }

  if (step === 2) {
    if (!values.focusArea) {
      errors.focusArea = 'Please choose the area you would most like to develop.';
    }
    if (values.expectation.trim().length < 10) {
      errors.expectation = 'Please share what you expect to gain from this seminar.';
    }
    if (!values.consent) {
      errors.consent = 'Please confirm your details and consent to being contacted.';
    }
  }

  return errors;
}

function Field({ id, label, error, children }) {
  return (
    <div className="form-field">
      <label htmlFor={id}>
        {label} <span aria-hidden="true">*</span>
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

function ChoiceGroup({ legend, name, options, value, onChange, error, disabled }) {
  return (
    <fieldset className="choice-group">
      <legend>
        {legend} <span aria-hidden="true">*</span>
      </legend>
      <div className="choice-grid">
        {options.map((option) => (
          <label
            key={option.value}
            className={`choice${value === option.value ? ' is-selected' : ''}`}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={onChange}
              disabled={disabled}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {error && <p className="field-error">{error}</p>}
    </fieldset>
  );
}

export default function SeminarPage() {
  const [params] = useSearchParams();
  const eventId = params.get('event') || '';
  const { items: publishedEvents, ready: eventsReady } = usePublishedEvents();
  const event = useMemo(
    () => publishedEvents.find((item) => item.id === eventId),
    [publishedEvents, eventId],
  );
  const eventClosed = Boolean(eventId) && eventsReady && !event;

  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [serverMessage, setServerMessage] = useState('');

  const steps = seminarContent.steps;
  const locked = status === 'submitting' || status === 'success';

  function handleChange(event) {
    const { name, type, value, checked } = event.target;
    const nextValue =
      name === 'mobile' ? tenDigitMobile(value) : type === 'checkbox' ? checked : value;
    setForm((prev) => ({ ...prev, [name]: nextValue }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function goNext() {
    const nextErrors = validateStep(step, form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setStatus('error');
      setServerMessage('Please complete this section before continuing.');
      return;
    }
    setStatus('idle');
    setServerMessage('');
    setStep((current) => Math.min(current + 1, steps.length - 1));
  }

  function goBack() {
    setStatus('idle');
    setServerMessage('');
    setErrors({});
    setStep((current) => Math.max(current - 1, 0));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (eventClosed) {
      setStatus('error');
      setServerMessage('This seminar is not open for registration.');
      return;
    }
    if (locked) return;

    const nextErrors = validateStep(2, form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setStatus('error');
      setServerMessage('Please complete this section before submitting.');
      return;
    }

    setStatus('submitting');
    setServerMessage('');

    try {
      const response = await fetch(`${API_BASE}/api/seminar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId,
          fullName: form.fullName.trim(),
          mobile: tenDigitMobile(form.mobile),
          email: form.email.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          occupation: form.occupation,
          experience: form.experience,
          focusArea: form.focusArea,
          expectation: form.expectation.trim(),
          consent: true,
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
        setServerMessage(data.message || 'Something went wrong. Please try again.');
        return;
      }

      setStatus('success');
      setServerMessage(data.message || 'Thank you. Your registration has been received.');
    } catch {
      setStatus('error');
      setServerMessage('Unable to reach the server. Please try again in a moment.');
    }
  }

  return (
    <>
      <Seo
        title="Complete your registration"
        description="Register for a Team Royal Victory seminar in three short steps."
      />

      <section className="page-hero" aria-labelledby="seminar-heading">
        <div className="container page-hero__inner">
          <p className="page-hero__eyebrow">{seminarContent.eyebrow}</p>
          <h1 id="seminar-heading">{seminarContent.title}</h1>
          <p className="page-hero__text">{seminarContent.intro}</p>
        </div>
      </section>

      <section className="section seminar-register">
        <div className="container seminar-register__wrap">
          {event && (
            <p className="seminar-register__event">
              <span>Registering for</span>
              <strong>{event.title}</strong>
              <span>
                {formatSeminarDate(event.date)}
                {event.place ? ` · ${event.place}` : ''}
              </span>
            </p>
          )}
          {eventClosed && (
            <p className="seminar-register__event" role="status">
              This seminar is not open for registration.
            </p>
          )}

          <ol className="seminar-steps" aria-label="Registration progress">
            {steps.map((item, index) => (
              <li
                key={item.index}
                className={
                  index === step ? 'is-current' : index < step ? 'is-done' : ''
                }
                aria-current={index === step ? 'step' : undefined}
              >
                <span>{item.index}</span>
                {item.title}
              </li>
            ))}
          </ol>

          <form className="seminar-form" onSubmit={handleSubmit} noValidate>
            <header className="seminar-form__head">
              <p>Section {steps[step].index}</p>
              <h2>{steps[step].title}</h2>
            </header>

            {serverMessage && (
              <div
                className={`form-alert ${
                  status === 'success' ? 'form-alert--success' : 'form-alert--error'
                }`}
                role="status"
              >
                <strong>
                  {status === 'success'
                    ? seminarContent.successTitle
                    : seminarContent.errorTitle}
                </strong>
                <p>{serverMessage}</p>
              </div>
            )}

            {status !== 'success' && step === 0 && (
              <div className="seminar-form__fields">
                <Field id="fullName" label="Full Name" error={errors.fullName}>
                  <input
                    id="fullName"
                    name="fullName"
                    autoComplete="name"
                    value={form.fullName}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                  />
                </Field>
                <div className="form-row">
                  <Field id="mobile" label="Mobile Number" error={errors.mobile}>
                    <input
                      id="mobile"
                      name="mobile"
                      type="tel"
                      autoComplete="tel"
                      inputMode="numeric"
                      pattern="[0-9]{10}"
                      value={tenDigitMobile(form.mobile)}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.mobile)}
                      aria-describedby={errors.mobile ? 'mobile-error' : undefined}
                    />
                  </Field>
                  <Field id="email" label="Email Address" error={errors.email}>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                    />
                  </Field>
                </div>
                <div className="form-row">
                  <Field id="city" label="City" error={errors.city}>
                    <input
                      id="city"
                      name="city"
                      autoComplete="address-level2"
                      value={form.city}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.city)}
                    />
                  </Field>
                  <Field id="state" label="State" error={errors.state}>
                    <input
                      id="state"
                      name="state"
                      autoComplete="address-level1"
                      value={form.state}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.state)}
                    />
                  </Field>
                </div>
              </div>
            )}

            {status !== 'success' && step === 1 && (
              <div className="seminar-form__fields">
                <ChoiceGroup
                  legend="Current Occupation"
                  name="occupation"
                  options={seminarContent.occupations}
                  value={form.occupation}
                  onChange={handleChange}
                  error={errors.occupation}
                />
                <ChoiceGroup
                  legend="Total Experience in Direct Selling"
                  name="experience"
                  options={seminarContent.experience}
                  value={form.experience}
                  onChange={handleChange}
                  error={errors.experience}
                />
              </div>
            )}

            {status !== 'success' && step === 2 && (
              <div className="seminar-form__fields">
                <ChoiceGroup
                  legend="Which area would you most like to develop?"
                  name="focusArea"
                  options={seminarContent.focusAreas}
                  value={form.focusArea}
                  onChange={handleChange}
                  error={errors.focusArea}
                />
                <Field
                  id="expectation"
                  label="What do you expect to gain from this seminar?"
                  error={errors.expectation}
                >
                  <textarea
                    id="expectation"
                    name="expectation"
                    rows="4"
                    value={form.expectation}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.expectation)}
                    aria-describedby={errors.expectation ? 'expectation-error' : undefined}
                  />
                </Field>
                <label className={`consent${errors.consent ? ' is-invalid' : ''}`}>
                  <input
                    type="checkbox"
                    name="consent"
                    checked={form.consent}
                    onChange={handleChange}
                  />
                  <span>{seminarContent.consent}</span>
                </label>
                {errors.consent && <p className="field-error">{errors.consent}</p>}
              </div>
            )}

            {status !== 'success' && (
              <div className="seminar-form__nav">
                {step > 0 && (
                  <Button type="button" variant="secondary" onClick={goBack}>
                    Back
                  </Button>
                )}
                {step < steps.length - 1 ? (
                  <Button type="button" onClick={goNext}>
                    Continue
                  </Button>
                ) : (
                  <Button type="submit" disabled={status === 'submitting' || eventClosed}>
                    {status === 'submitting' ? 'Submitting…' : 'Submit registration'}
                  </Button>
                )}
              </div>
            )}
          </form>
        </div>
      </section>
    </>
  );
}
