import { useEffect, useState } from 'react';
import Button from '../components/Button';
import Seo from '../components/Seo';
import { joinContent } from '../content/join';
import '../components/PageHero.css';
import './ContactPage.css';
import './SeminarPage.css';
import './JoinPage.css';

const API_BASE = import.meta.env.DEV ? '' : import.meta.env.VITE_API_BASE_URL || '';

const initialForm = {
  fullName: '',
  mobile: '',
  email: '',
  city: '',
  state: '',
  education: '',
  occupation: '',
  experience: '',
  companyName: '',
  awplAwareness: '',
  interest: '',
  consent: false,
};

export default function JoinPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [serverMessage, setServerMessage] = useState('');

  const steps = [
    joinContent.sections.personal,
    joinContent.sections.background,
    joinContent.sections.interest,
  ];
  const locked = status === 'submitting' || status === 'success';

  useEffect(() => {
    if (status !== 'success') return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [status]);

  function handleChange(event) {
    const { name, type, value, checked } = event.target;
    const nextValue =
      name === 'mobile'
        ? value.replace(/\D/g, '').slice(0, 10)
        : type === 'checkbox'
          ? checked
          : value;
    setForm((prev) => ({ ...prev, [name]: nextValue }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function validate(current) {
    const next = {};
    if (current === 0) {
      if (form.fullName.trim().length < 2) next.fullName = 'Please enter your full name.';
      if (!/^\d{10}$/.test(form.mobile.replace(/\D/g, '').slice(0, 10))) {
        next.mobile = 'Please enter a 10-digit mobile number.';
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        next.email = 'Please enter a valid email address.';
      }
      if (form.city.trim().length < 2) next.city = 'Please enter your city.';
      if (form.state.trim().length < 2) next.state = 'Please enter your state.';
    }
    if (current === 1) {
      if (form.education.trim().length < 2) {
        next.education = 'Please share your educational background.';
      }
      if (!form.occupation) next.occupation = 'Please select your current occupation.';
      if (!form.experience) next.experience = 'Please select your direct selling experience.';
    }
    if (current === 2) {
      if (!form.awplAwareness) next.awplAwareness = 'Please choose one option.';
      if (!form.interest) next.interest = 'Please choose one option.';
      if (!form.consent) next.consent = 'Please confirm your details and consent to being contacted.';
    }
    return next;
  }

  function goNext() {
    const nextErrors = validate(step);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setStatus('error');
      setServerMessage('Please complete this section before continuing.');
      return;
    }
    setStatus('idle');
    setServerMessage('');
    setStep((current) => current + 1);
  }

  function goBack() {
    setStatus('idle');
    setServerMessage('');
    setErrors({});
    setStep((current) => current - 1);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (locked) return;
    const nextErrors = validate(2);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setStatus('error');
      setServerMessage('Please complete this section before submitting.');
      return;
    }

    setStatus('submitting');
    try {
      const response = await fetch(`${API_BASE}/api/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          mobile: form.mobile.replace(/\D/g, '').slice(0, 10),
          email: form.email.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          education: form.education.trim(),
          occupation: form.occupation,
          experience: form.experience,
          companyName: form.companyName.trim(),
          awplAwareness: form.awplAwareness,
          interest: form.interest,
          consent: true,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus('error');
        setServerMessage(data.message || 'Something went wrong. Please try again.');
        return;
      }
      setStatus('success');
      setServerMessage('Your form has been submitted and our team will contact you soon.');
    } catch {
      setStatus('error');
      setServerMessage('Unable to reach the server. Please try again in a moment.');
    }
  }

  return (
    <>
      <Seo
        title="Join Our Team"
        description="Register your interest in joining Team Royal Victory Dream Riders."
      />
      <section className="page-hero" aria-labelledby="join-heading">
        <div className="container page-hero__inner">
          <p className="page-hero__eyebrow">{joinContent.eyebrow}</p>
          <h1 id="join-heading">{joinContent.title}</h1>
          <p className="page-hero__text">{joinContent.intro}</p>
        </div>
      </section>
      <section className="section seminar-register">
        <div className="container seminar-register__wrap">
          <ol className="seminar-steps" aria-label="Registration progress">
            {steps.map((item, index) => (
              <li
                key={item.index}
                className={index === step ? 'is-current' : index < step ? 'is-done' : ''}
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
              <p className="join-step__intro">{steps[step].intro}</p>
            </header>
            {status === 'error' && serverMessage && (
              <div className="form-alert form-alert--error" role="status">
                <p>{serverMessage}</p>
              </div>
            )}
            {status !== 'success' && step === 0 && (
              <div className="seminar-form__fields">
                <div className="form-field">
                  <label htmlFor="fullName">Full Name <span aria-hidden="true">*</span></label>
                  <input id="fullName" name="fullName" value={form.fullName} onChange={handleChange} />
                  {errors.fullName && <p className="field-error">{errors.fullName}</p>}
                </div>
                <div className="form-row">
                  <div className="form-field">
                    <label htmlFor="mobile">Mobile Number <span aria-hidden="true">*</span></label>
                    <input
                      id="mobile"
                      name="mobile"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      maxLength={10}
                      pattern="[0-9]{10}"
                      value={form.mobile.replace(/\D/g, '').slice(0, 10)}
                      onChange={handleChange}
                    />
                    {errors.mobile && <p className="field-error">{errors.mobile}</p>}
                  </div>
                  <div className="form-field">
                    <label htmlFor="email">Email Address <span aria-hidden="true">*</span></label>
                    <input id="email" name="email" type="email" value={form.email} onChange={handleChange} />
                    {errors.email && <p className="field-error">{errors.email}</p>}
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-field">
                    <label htmlFor="city">City <span aria-hidden="true">*</span></label>
                    <input id="city" name="city" value={form.city} onChange={handleChange} />
                    {errors.city && <p className="field-error">{errors.city}</p>}
                  </div>
                  <div className="form-field">
                    <label htmlFor="state">State <span aria-hidden="true">*</span></label>
                    <input id="state" name="state" value={form.state} onChange={handleChange} />
                    {errors.state && <p className="field-error">{errors.state}</p>}
                  </div>
                </div>
              </div>
            )}
            {status !== 'success' && step === 1 && (
              <div className="seminar-form__fields">
                <div className="form-field">
                  <label htmlFor="education">Educational Background Details <span aria-hidden="true">*</span></label>
                  <textarea id="education" name="education" rows="3" value={form.education} onChange={handleChange} />
                  {errors.education && <p className="field-error">{errors.education}</p>}
                </div>
                <fieldset className="choice-group">
                  <legend>Current Occupation <span aria-hidden="true">*</span></legend>
                  <div className="choice-grid">
                    {joinContent.occupations.map((option) => (
                      <label key={option.value} className={`choice${form.occupation === option.value ? ' is-selected' : ''}`}>
                        <input type="radio" name="occupation" value={option.value} checked={form.occupation === option.value} onChange={handleChange} />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                  {errors.occupation && <p className="field-error">{errors.occupation}</p>}
                </fieldset>
                <fieldset className="choice-group">
                  <legend>Total Experience in Direct Selling <span aria-hidden="true">*</span></legend>
                  <div className="choice-grid">
                    {joinContent.experience.map((option) => (
                      <label key={option.value} className={`choice${form.experience === option.value ? ' is-selected' : ''}`}>
                        <input type="radio" name="experience" value={option.value} checked={form.experience === option.value} onChange={handleChange} />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                  {errors.experience && <p className="field-error">{errors.experience}</p>}
                </fieldset>
                <div className="form-field">
                  <label htmlFor="companyName">Company Name</label>
                  <input id="companyName" name="companyName" value={form.companyName} onChange={handleChange} />
                </div>
              </div>
            )}
            {status !== 'success' && step === 2 && (
              <div className="seminar-form__fields">
                <fieldset className="choice-group">
                  <legend>Do you know about Asclepius Wellness Private Limited (AWPL)? <span aria-hidden="true">*</span></legend>
                  <div className="choice-grid">
                    {joinContent.awareness.map((option) => (
                      <label key={option.value} className={`choice${form.awplAwareness === option.value ? ' is-selected' : ''}`}>
                        <input type="radio" name="awplAwareness" value={option.value} checked={form.awplAwareness === option.value} onChange={handleChange} />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                  {errors.awplAwareness && <p className="field-error">{errors.awplAwareness}</p>}
                </fieldset>
                <fieldset className="choice-group">
                  <legend>Are you interested in exploring the opportunity and working with TEAM ROYAL VICTORY – DREAM RIDERS? <span aria-hidden="true">*</span></legend>
                  <div className="choice-grid">
                    {joinContent.interest.map((option) => (
                      <label key={option.value} className={`choice${form.interest === option.value ? ' is-selected' : ''}`}>
                        <input type="radio" name="interest" value={option.value} checked={form.interest === option.value} onChange={handleChange} />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                  {errors.interest && <p className="field-error">{errors.interest}</p>}
                </fieldset>
                <label className="consent">
                  <input type="checkbox" name="consent" checked={form.consent} onChange={handleChange} />
                  <span>{joinContent.consent}</span>
                </label>
                {errors.consent && <p className="field-error">{errors.consent}</p>}
              </div>
            )}
            {status !== 'success' && (
              <div className="seminar-form__nav">
                {step > 0 && (
                  <Button type="button" variant="secondary" onClick={goBack}>Back</Button>
                )}
                {step < 2 ? (
                  <Button type="button" onClick={goNext}>Continue</Button>
                ) : (
                  <Button type="submit" disabled={locked}>{status === 'submitting' ? 'Submitting…' : joinContent.submitLabel}</Button>
                )}
              </div>
            )}
          </form>
        </div>
      </section>

      {status === 'success' && (
        <div className="join-popup" role="presentation">
          <div
            className="join-popup__card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="join-popup-title"
          >
            <p className="join-popup__eyebrow">Registration received</p>
            <h2 id="join-popup-title">
              Your form has been submitted and our team will contact you soon.
            </h2>
            <Button to="/">Back to home</Button>
          </div>
        </div>
      )}
    </>
  );
}
