import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { DEMO_PERSONAS } from '../data/seedData.js';

export default function LoginScreen({ onLogin }) {
  const [selectedPersona, setSelectedPersona] = useState(DEMO_PERSONAS[0]);
  const [email, setEmail] = useState(DEMO_PERSONAS[0].email);
  const [password, setPassword] = useState('lendpulse-demo');
  const [error, setError] = useState('');

  const handleSelectPersona = (persona) => {
    setSelectedPersona(persona);
    setEmail(persona.email);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Enter any email or pick a demo persona above to enter.');
      return;
    }
    const matched =
      DEMO_PERSONAS.find((p) => p.email.toLowerCase() === email.trim().toLowerCase()) || {
        ...selectedPersona,
        name: email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        email: email.trim(),
      };
    onLogin(matched);
  };

  return (
    <div className="login-page">
      <section className="login-hero">
        <div className="login-brand">
          <div className="brand-mark">
            <TrendingUp size={22} strokeWidth={2.5} />
          </div>
          <div>
            <div className="brand-name">LendPulse</div>
            <div style={{ fontSize: '0.76rem', color: 'rgba(226, 232, 240, 0.78)' }}>
              Modern Lending Operations
            </div>
          </div>
        </div>

        <div className="login-hero-copy">
          <h1>Smart loan management, built for clarity and speed.</h1>
          <p>
            Originate new loans in seconds, track every repayment in real time, monitor credit
            health, and run instant payoff simulations — all from one joyful workspace.
          </p>
        </div>

        <div className="login-preview-card">
          <div className="login-preview-top">
            <span className="login-preview-label">Live Demo Portfolio Snapshot</span>
            <span className="login-preview-pill">98.4% On-Time</span>
          </div>
          <div className="login-preview-stats">
            <div>
              <div className="login-preview-stat-val mono">$664k</div>
              <div className="login-preview-stat-lbl">Originated Volume</div>
            </div>
            <div>
              <div className="login-preview-stat-val mono">10</div>
              <div className="login-preview-stat-lbl">Managed Loans</div>
            </div>
            <div>
              <div className="login-preview-stat-val mono">7.7%</div>
              <div className="login-preview-stat-lbl">Avg Portfolio APR</div>
            </div>
          </div>
          <div className="login-preview-bars" aria-hidden="true">
            {[42, 56, 51, 68, 63, 78, 84, 92, 100].map((h, i) => (
              <div
                key={i}
                className={`login-preview-bar ${i >= 7 ? 'accent' : ''}`}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>

        <div className="login-hero-footer">
          <span>
            <ShieldCheck size={15} /> Interactive Sandbox
          </span>
          <span>
            <Zap size={15} /> Instant Amortization Engine
          </span>
          <span>
            <Sparkles size={15} /> Mobile-First Ready
          </span>
        </div>
      </section>

      <section className="login-form-side">
        <div className="login-card">
          <div className="login-card-header">
            <h2>Welcome to LendPulse</h2>
            <p>Choose a demo workspace role or sign in with any credentials to explore.</p>
          </div>

          <div className="persona-picker-label">1-Click Demo Personas</div>
          <div className="persona-grid">
            {DEMO_PERSONAS.map((persona) => {
              const isSelected = selectedPersona.id === persona.id;
              return (
                <button
                  key={persona.id}
                  id={`persona-${persona.id}`}
                  type="button"
                  className={`persona-btn ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleSelectPersona(persona)}
                >
                  <div className="persona-avatar" style={{ background: persona.avatarBg }}>
                    {persona.initials}
                  </div>
                  <div className="persona-info">
                    <div className="persona-name">
                      {persona.name}
                      {isSelected && <CheckCircle2 size={15} color="#2563EB" />}
                    </div>
                    <div className="persona-role">
                      {persona.role} — {persona.tagline}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            id="instant-demo-enter-btn"
            type="button"
            className="btn btn-primary btn-lg btn-block"
            onClick={() => onLogin(selectedPersona)}
          >
            Enter Demo as {selectedPersona.name.split(' ')[0]}
            <ArrowRight size={18} />
          </button>

          <div className="form-divider">or sign in with custom demo email</div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                Work Email
              </label>
              <div className="input-wrap">
                <Mail size={16} className="input-icon" />
                <input
                  id="login-email"
                  type="email"
                  className="form-input with-icon"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  placeholder="name@company.com"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <div className="input-wrap">
                <Lock size={16} className="input-icon" />
                <input
                  id="login-password"
                  type="password"
                  className="form-input with-icon"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter any password"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                style={{
                  color: '#BE123C',
                  background: '#FFF1F2',
                  padding: '8px 12px',
                  borderRadius: 8,
                  fontSize: '0.8rem',
                  marginBottom: 12,
                }}
              >
                {error}
              </div>
            )}

            <button id="login-submit-btn" type="submit" className="btn btn-secondary btn-block">
              Sign In to Workspace
            </button>
          </form>

          <div className="demo-hint">
            <Sparkles size={16} style={{ flexShrink: 0 }} />
            <span>
              <strong>Frontend Demo Mode:</strong> All changes save locally in your browser and can
              be reset anytime.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
