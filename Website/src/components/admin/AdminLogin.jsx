import { useState } from 'react';
import logo from '../../assets/logo.png';
import { signInAdmin } from '../../data/adminStore.js';

export default function AdminLogin({ onLogin, onBackToStore }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const session = await signInAdmin(email, password);
      onLogin(session);
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="adm-login-page">
      <div className="adm-login-glow" aria-hidden="true" />

      <div className="adm-login-card">
        <div className="adm-login-brand">
          <img src={logo} alt="FutureNature" className="adm-login-logo" />
          <span className="adm-login-pill">Admin Portal</span>
        </div>

        <h1 className="adm-login-title">Welcome Back</h1>
        <p className="adm-login-subtitle">
          Sign in to manage FutureNature products and daily deals.
        </p>

        {error && (
          <div className="adm-login-error" role="alert">
            {error}
          </div>
        )}

        <form className="adm-login-form" onSubmit={handleSubmit}>
          <label className="adm-field">
            <span>Email Address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@futurenature.in"
              autoComplete="email"
              required
            />
          </label>

          <label className="adm-field">
            <span>Password</span>
            <div className="adm-password-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="adm-toggle-pw"
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>

          <button
            type="submit"
            className="adm-btn-primary adm-login-submit"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <button
          type="button"
          className="adm-back-link"
          onClick={onBackToStore}
        >
          ← Back to store
        </button>
      </div>
    </div>
  );
}
