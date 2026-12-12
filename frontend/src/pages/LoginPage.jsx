import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import Logo from '../components/Logo';
import Seo from '../components/Seo';
import { DEMO_CREDENTIALS, isAuthenticated, login, rememberedPassword } from '../utils/auth';
import './LoginPage.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const [memberId, setMemberId] = useState(DEMO_CREDENTIALS.memberId);
  const [password, setPassword] = useState(rememberedPassword);
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated()) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const result = await login(memberId, password, remember);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError('');
    navigate('/dashboard', { replace: true });
  };

  return (
    <>
      <Seo
        title="Login"
        description="Sign in to Team Royal Victory Dream Riders with your email and password."
      />

      <section className="login-page" aria-labelledby="login-heading">
        <div className="login-page__shell">
          <aside className="login-page__aside" aria-hidden="true">
            <p className="login-page__aside-eyebrow">Team Royal Victory</p>
            <p className="login-page__aside-title">
              Dream beyond limits.
              <br />
              Rise with purpose.
            </p>
            <p className="login-page__aside-text">
              Member access for learning, leadership, and team growth with
              Asclepius Wellness.
            </p>
          </aside>

          <div className="login-page__panel">
            <div className="login-page__brand">
              <Logo />
              <p className="login-page__eyebrow">Member access</p>
              <h1 id="login-heading">Sign in</h1>
              <p className="login-page__lead">
                Email and password are prefilled for quick access. You can change
                them anytime.
              </p>
            </div>

            <form
              className="login-form"
              method="post"
              autoComplete="on"
              onSubmit={onSubmit}
            >
              <div className="form-field">
                <label htmlFor="login-id">Email ID</label>
                <input
                  id="login-id"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={memberId}
                  onChange={(event) => setMemberId(event.target.value)}
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="login-password">Password</label>
                <div className="login-form__password">
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    className="login-form__toggle"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <label className="login-form__remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                />
                <span>Keep me signed in on this device</span>
              </label>

              {error ? (
                <p className="login-form__notice login-form__notice--error" role="alert">
                  {error}
                </p>
              ) : null}

              <div className="login-form__actions">
                <Button type="submit" size="lg" className="login-form__submit" disabled={submitting}>
                  {submitting ? 'Signing in…' : 'Sign in'}
                </Button>
                <Link to="/" className="login-form__back">
                  Back to home
                </Link>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
