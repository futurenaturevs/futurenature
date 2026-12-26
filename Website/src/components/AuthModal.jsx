import { useEffect, useState } from 'react';
import logo from '../assets/logo.png';
import {
  signInCustomer,
  signOutCustomer,
  signUpCustomer,
} from '../data/adminStore.js';
import '../styles/auth-modal.css';

export default function AuthModal({
  open,
  customer,
  onClose,
  onAuthChange,
}) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setError('');
      setNotice('');
    }
  }, [open, mode]);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const session = await signInCustomer({
          email: form.email,
          password: form.password,
        });
        onAuthChange(session);
        onClose();
      } else {
        const res = await signUpCustomer({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
        });
        if (res?.accessToken && res?.customer) {
          onAuthChange({ ...res.customer, accessToken: res.accessToken });
          onClose();
        } else {
          setNotice(
            'Account created! Please check your email to confirm, then sign in.'
          );
          setMode('login');
          setForm((prev) => ({ ...prev, password: '' }));
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    signOutCustomer();
    onAuthChange(null);
    onClose();
  };

  return (
    <div
      className="auth-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={customer ? 'Account' : mode === 'login' ? 'Sign In' : 'Create Account'}
      onClick={onClose}
    >
      <div className="auth-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="auth-modal-close"
          aria-label="Close"
          onClick={onClose}
        >
          ×
        </button>

        <div className="auth-header-row">
          <div className="auth-modal-brand">
            <img src={logo} alt="FutureNature" className="auth-modal-logo" />
          </div>
          {!customer && (
            <div className="auth-header-text">
              <span className="auth-eyebrow">
                {mode === 'login' ? 'WELCOME BACK' : 'JOIN FUTURENATURE'}
              </span>
              <h2 className="auth-title">
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </h2>
            </div>
          )}
        </div>

        {customer ? (
          <div className="auth-profile-view">
            <span className="auth-eyebrow">MEMBER ACCOUNT</span>
            <h2 className="auth-title">{customer.name || 'Customer'}</h2>
            <p className="auth-subtitle">{customer.email}</p>
            {customer.phone && (
              <p className="auth-phone">{customer.phone}</p>
            )}
            <button
              type="button"
              className="auth-submit-btn auth-logout-btn"
              onClick={handleLogout}
            >
              Sign Out
            </button>
          </div>
        ) : (
          <>
            <div className="auth-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`auth-tab${mode === 'login' ? ' is-active' : ''}`}
                onClick={() => setMode('login')}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                className={`auth-tab${mode === 'signup' ? ' is-active' : ''}`}
                onClick={() => setMode('signup')}
              >
                Sign Up
              </button>
            </div>

            {notice && (
              <div className="auth-notice" role="status">
                {notice}
              </div>
            )}
            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit}>
              {mode === 'signup' && (
                <>
                  <label className="auth-field">
                    <span>Full Name</span>
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      required
                    />
                  </label>

                  <label className="auth-field">
                    <span>Mobile Number</span>
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+91 74181 87578"
                    />
                  </label>
                </>
              )}

              <label className="auth-field">
                <span>Email Address</span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </label>

              <label className="auth-field">
                <span>Password</span>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder={
                    mode === 'signup'
                      ? 'Minimum 6 characters'
                      : 'Enter your password'
                  }
                  autoComplete={
                    mode === 'signup' ? 'new-password' : 'current-password'
                  }
                  minLength={6}
                  required
                />
              </label>

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={loading}
              >
                {loading
                  ? mode === 'login'
                    ? 'Signing in...'
                    : 'Creating account...'
                  : mode === 'login'
                    ? 'Sign In →'
                    : 'Create Account →'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
