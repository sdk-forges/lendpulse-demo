import React, { useMemo, useState } from 'react';
import { ArrowRight, Calculator, Sparkles, TrendingDown, Zap } from 'lucide-react';
import {
  formatCurrency,
  generateAmortizationSchedule,
} from '../data/seedData.js';
import { PayoffComparisonChart } from './Charts.jsx';

const PRESETS = [
  { label: 'Growth Capital', type: 'business', principal: 80000, apr: 8.5, term: 36, extra: 350 },
  { label: 'Home Remodel', type: 'home', principal: 125000, apr: 6.4, term: 60, extra: 400 },
  { label: 'EV Fleet Auto', type: 'auto', principal: 48000, apr: 6.9, term: 48, extra: 200 },
  { label: 'Personal Flex', type: 'personal', principal: 22000, apr: 10.2, term: 24, extra: 150 },
];

export default function SimulatorView({ onCreateFromSim }) {
  const [principal, setPrincipal] = useState(75000);
  const [apr, setApr] = useState(7.8);
  const [termMonths, setTermMonths] = useState(48);
  const [extraMonthly, setExtraMonthly] = useState(250);
  const [loanType, setLoanType] = useState('business');

  const base = useMemo(
    () => generateAmortizationSchedule(principal, apr, termMonths, 0, 0),
    [principal, apr, termMonths]
  );

  const turbo = useMemo(
    () => generateAmortizationSchedule(principal, apr, termMonths, extraMonthly, 0),
    [principal, apr, termMonths, extraMonthly]
  );

  const interestSaved = Math.max(0, Math.round((base.totalInterest - turbo.totalInterest) * 100) / 100);
  const monthsSaved = Math.max(0, base.actualMonths - turbo.actualMonths);
  const principalPct = Math.round((principal / Math.max(1, turbo.totalPayment)) * 100);

  return (
    <div>
      {/* Quick Presets */}
      <div className="filter-bar">
        <div>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Interactive EMI & Payoff Lab</h2>
          <p style={{ fontSize: '0.84rem', color: '#64748B', marginTop: 2 }}>
            Experiment with principal, APR, term length, and extra monthly payments in real time.
          </p>
        </div>
        <div className="filter-tabs">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              className="filter-tab"
              onClick={() => {
                setPrincipal(p.principal);
                setApr(p.apr);
                setTermMonths(p.term);
                setExtraMonthly(p.extra);
                setLoanType(p.type);
              }}
            >
              <Sparkles size={13} color="#2563EB" />
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="simulator-grid">
        {/* Left Controls Card */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Configure Loan Parameters</div>
              <div className="card-subtitle">Slide any control to recalculate amortization instantly</div>
            </div>
            <Calculator size={20} color="#2563EB" />
          </div>

          <div className="slider-group">
            <div className="slider-header">
              <label className="form-label" style={{ marginBottom: 0 }}>
                Loan Principal
              </label>
              <span className="slider-val">{formatCurrency(principal)}</span>
            </div>
            <input
              id="sim-principal-slider"
              type="range"
              className="range-slider"
              min={5000}
              max={300000}
              step={2500}
              value={principal}
              onChange={(e) => setPrincipal(Number(e.target.value))}
            />
            <div className="slider-limits">
              <span>$5,000</span>
              <span>$150,000</span>
              <span>$300,000</span>
            </div>
          </div>

          <div className="slider-group">
            <div className="slider-header">
              <label className="form-label" style={{ marginBottom: 0 }}>
                Annual Interest Rate (APR)
              </label>
              <span className="slider-val">{apr.toFixed(2)}%</span>
            </div>
            <input
              id="sim-apr-slider"
              type="range"
              className="range-slider"
              min={2.5}
              max={20}
              step={0.1}
              value={apr}
              onChange={(e) => setApr(Number(e.target.value))}
            />
            <div className="slider-limits">
              <span>2.5%</span>
              <span>11.0%</span>
              <span>20.0%</span>
            </div>
          </div>

          <div className="slider-group">
            <div className="slider-header">
              <label className="form-label" style={{ marginBottom: 0 }}>
                Loan Term Length
              </label>
              <span className="slider-val">
                {termMonths} months ({(termMonths / 12).toFixed(1)} yrs)
              </span>
            </div>
            <input
              id="sim-term-slider"
              type="range"
              className="range-slider"
              min={6}
              max={120}
              step={6}
              value={termMonths}
              onChange={(e) => setTermMonths(Number(e.target.value))}
            />
            <div className="slider-limits">
              <span>6 mo</span>
              <span>60 mo</span>
              <span>120 mo</span>
            </div>
          </div>

          <div
            style={{
              padding: 16,
              borderRadius: 14,
              background: '#ECFDF5',
              border: '1px solid #A7F3D0',
              marginBottom: 20,
            }}
          >
            <div className="slider-header">
              <label
                className="form-label"
                style={{ marginBottom: 0, display: 'inline-flex', alignItems: 'center', gap: 6, color: '#065F46' }}
              >
                <Zap size={15} color="#059669" /> Extra Monthly Principal Boost
              </label>
              <span className="slider-val emerald">+{formatCurrency(extraMonthly)}/mo</span>
            </div>
            <input
              id="sim-extra-slider"
              type="range"
              className="range-slider emerald"
              min={0}
              max={2000}
              step={50}
              value={extraMonthly}
              onChange={(e) => setExtraMonthly(Number(e.target.value))}
            />
            <div className="slider-limits" style={{ color: '#047857' }}>
              <span>$0 extra</span>
              <span>+$1,000/mo</span>
              <span>+$2,000/mo</span>
            </div>
          </div>

          <button
            id="sim-create-loan-btn"
            type="button"
            className="btn btn-primary btn-lg btn-block"
            onClick={() =>
              onCreateFromSim({
                type: loanType,
                principal,
                apr,
                termMonths,
                title: `Custom ${termMonths}-Month Financing`,
              })
            }
          >
            Originate Loan With These Exact Terms
            <ArrowRight size={18} />
          </button>
        </div>

        {/* Right Live Output & Curve Card */}
        <div>
          <div className="sim-hero-banner">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14 }}>
              <div>
                <div style={{ fontSize: '0.78rem', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '0.07em', fontWeight: 600 }}>
                  Standard Monthly EMI
                </div>
                <div className="mono" style={{ fontSize: '2.3rem', fontWeight: 800, marginTop: 4 }}>
                  {formatCurrency(base.baseEmi)}
                </div>
                {extraMonthly > 0 && (
                  <div style={{ fontSize: '0.84rem', color: '#A7F3D0', marginTop: 4 }}>
                    Accelerated monthly outlay: <strong className="mono">{formatCurrency(base.baseEmi + extraMonthly)}</strong>
                  </div>
                )}
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.76rem', opacity: 0.8 }}>Total Cost (Accelerated)</div>
                <div className="mono" style={{ fontSize: '1.28rem', fontWeight: 700, marginTop: 2 }}>
                  {formatCurrency(turbo.totalPayment)}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#BFDBFE', marginTop: 2 }}>
                  Interest: <strong className="mono">{formatCurrency(turbo.totalInterest)}</strong>
                </div>
              </div>
            </div>

            {/* Principal vs Interest Stacked Bar */}
            <div style={{ marginTop: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', marginBottom: 6, opacity: 0.9 }}>
                <span>Principal ({principalPct}%)</span>
                <span>Interest ({100 - principalPct}%)</span>
              </div>
              <div style={{ height: 10, borderRadius: 999, background: 'rgba(255,255,255,0.2)', overflow: 'hidden', display: 'flex' }}>
                <div style={{ width: `${principalPct}%`, background: '#38BDF8', transition: 'width 0.3s ease' }} />
                <div style={{ flex: 1, background: '#FBBF24' }} />
              </div>
            </div>
          </div>

          {extraMonthly > 0 && (
            <div className="sim-savings-strip">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <TrendingDown size={22} color="#059669" />
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.96rem' }}>
                    Save {formatCurrency(interestSaved)} in interest!
                  </div>
                  <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>
                    Debt-free <strong>{monthsSaved} months earlier</strong> ({turbo.actualMonths} mo vs {base.actualMonths} mo)
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-header" style={{ marginBottom: 12 }}>
              <div>
                <div className="card-title">Payoff Balance Trajectory</div>
                <div className="card-subtitle">Standard schedule vs. extra-payment acceleration</div>
              </div>
            </div>
            <PayoffComparisonChart
              baseSchedule={base.schedule}
              turboSchedule={turbo.schedule}
              principal={principal}
            />
            <div style={{ display: 'flex', gap: 18, marginTop: 10, fontSize: '0.78rem', color: '#475569', flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 14, height: 3, background: '#10B981', borderRadius: 2 }} />
                Accelerated Balance ({turbo.actualMonths} mo)
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 14, height: 3, borderTop: '2.5px dashed #94A3B8' }} />
                Standard Schedule ({base.actualMonths} mo)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
