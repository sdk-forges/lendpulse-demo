import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Car,
  CheckCircle2,
  CreditCard,
  GraduationCap,
  Home,
  Search,
  Sparkles,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import {
  LOAN_TYPES,
  calculateEMI,
  formatCurrency,
  getCreditBand,
  getStatusMeta,
} from '../data/seedData.js';

const TYPE_ICONS = {
  business: Briefcase,
  home: Home,
  auto: Car,
  personal: Wallet,
  education: GraduationCap,
};

export function NewLoanModal({ borrowers, initialDraft, onClose, onCreateLoan }) {
  const [step, setStep] = useState(1);
  const [borrowerId, setBorrowerId] = useState(borrowers[0]?.id || '');
  const [loanType, setLoanType] = useState(initialDraft?.type || 'business');
  const [title, setTitle] = useState(initialDraft?.title || '');
  const [principal, setPrincipal] = useState(initialDraft?.principal || 45000);
  const [apr, setApr] = useState(initialDraft?.apr || LOAN_TYPES.business.defaultApr);
  const [termMonths, setTermMonths] = useState(initialDraft?.termMonths || 36);
  const [collateral, setCollateral] = useState('Business Equipment & Receivables');
  const [autoPay, setAutoPay] = useState(true);
  const [initialStatus, setInitialStatus] = useState('active');

  const selectedBorrower = borrowers.find((b) => b.id === borrowerId);
  const creditBand = getCreditBand(selectedBorrower?.creditScore || 720);
  const emi = useMemo(() => calculateEMI(principal, apr, termMonths), [principal, apr, termMonths]);
  const totalRepayment = emi * termMonths;
  const totalInterest = Math.max(0, totalRepayment - principal);

  const handleSelectType = (typeId) => {
    setLoanType(typeId);
    setApr(LOAN_TYPES[typeId].defaultApr);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const fallbackTitle = `${LOAN_TYPES[loanType].label} — ${selectedBorrower?.name.split(' ')[0] || 'Client'}`;
    onCreateLoan({
      borrowerId,
      type: loanType,
      title: title.trim() || fallbackTitle,
      principal: Number(principal),
      apr: Number(apr),
      termMonths: Number(termMonths),
      collateral: collateral.trim() || 'Standard Loan Agreement',
      autoPay,
      status: initialStatus,
    });
  };

  return (
    <div className="backdrop center" onClick={onClose} role="dialog" aria-modal="true" aria-label="Originate new loan">
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 style={{ fontSize: '1.18rem', fontWeight: 800 }}>Originate New Loan</h2>
            <p style={{ fontSize: '0.8rem', color: '#64748B', marginTop: 2 }}>
              Step {step} of 2 · {step === 1 ? 'Borrower & Loan Category' : 'Terms, Rate & Live Schedule Preview'}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {step === 1 ? (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="new-loan-borrower">
                    Select Borrower
                  </label>
                  <select
                    id="new-loan-borrower"
                    className="form-select"
                    value={borrowerId}
                    onChange={(e) => setBorrowerId(e.target.value)}
                  >
                    {borrowers.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} — {b.company} (Credit {b.creditScore})
                      </option>
                    ))}
                  </select>
                  {selectedBorrower && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginTop: 8,
                        padding: '8px 12px',
                        borderRadius: 10,
                        background: '#F8FAFC',
                        fontSize: '0.78rem',
                      }}
                    >
                      <span style={{ color: '#475569' }}>
                        Annual Income: <strong className="mono">{formatCurrency(selectedBorrower.annualIncome)}</strong> · DTI:{' '}
                        <strong>{selectedBorrower.dti}%</strong>
                      </span>
                      <span
                        className="status-pill"
                        style={{ background: creditBand.bg, color: creditBand.color }}
                      >
                        {selectedBorrower.creditScore} {creditBand.label}
                      </span>
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="new-loan-title">
                    Loan Purpose / Title
                  </label>
                  <input
                    id="new-loan-title"
                    type="text"
                    className="form-input"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Q1 Inventory Working Capital Line"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <div className="form-label">Loan Product Category</div>
                  <div className="loan-type-grid">
                    {Object.values(LOAN_TYPES).map((t) => {
                      const Icon = TYPE_ICONS[t.id] || Wallet;
                      const isSelected = loanType === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          className={`loan-type-card ${isSelected ? 'selected' : ''}`}
                          onClick={() => handleSelectType(t.id)}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 5 }}>
                            <span
                              style={{
                                width: 30,
                                height: 30,
                                borderRadius: 8,
                                background: t.bg,
                                color: t.text,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <Icon size={16} />
                            </span>
                            <strong style={{ fontSize: '0.86rem', color: '#0F172A' }}>{t.label}</strong>
                          </div>
                          <div style={{ fontSize: '0.74rem', color: '#64748B', lineHeight: 1.35 }}>
                            {t.description}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Live Quote Banner */}
                <div
                  style={{
                    background: 'linear-gradient(135deg, #0F172A 0%, #1E40AF 100%)',
                    color: '#FFFFFF',
                    borderRadius: 16,
                    padding: '18px 20px',
                    marginBottom: 20,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.72rem', opacity: 0.8 }}>Monthly EMI</div>
                    <div className="mono" style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: 2 }}>
                      {formatCurrency(emi)}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.72rem', opacity: 0.8 }}>Total Interest</div>
                    <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 700, marginTop: 4, color: '#93C5FD' }}>
                      {formatCurrency(totalInterest)}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.72rem', opacity: 0.8 }}>Total Payback</div>
                    <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 700, marginTop: 4, color: '#6EE7B7' }}>
                      {formatCurrency(totalRepayment)}
                    </div>
                  </div>
                </div>

                <div className="slider-group">
                  <div className="slider-header">
                    <label className="form-label" style={{ marginBottom: 0 }}>
                      Loan Principal Amount
                    </label>
                    <span className="slider-val">{formatCurrency(principal)}</span>
                  </div>
                  <input
                    type="range"
                    className="range-slider"
                    min={5000}
                    max={250000}
                    step={2500}
                    value={principal}
                    onChange={(e) => setPrincipal(Number(e.target.value))}
                  />
                  <div className="slider-limits">
                    <span>$5,000</span>
                    <span>$250,000</span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="slider-group" style={{ marginBottom: 14 }}>
                    <div className="slider-header">
                      <label className="form-label" style={{ marginBottom: 0 }}>
                        APR (%)
                      </label>
                      <span className="slider-val">{apr.toFixed(1)}%</span>
                    </div>
                    <input
                      type="range"
                      className="range-slider"
                      min={3.5}
                      max={18}
                      step={0.1}
                      value={apr}
                      onChange={(e) => setApr(Number(e.target.value))}
                    />
                  </div>

                  <div className="slider-group" style={{ marginBottom: 14 }}>
                    <div className="slider-header">
                      <label className="form-label" style={{ marginBottom: 0 }}>
                        Term
                      </label>
                      <span className="slider-val">{termMonths} mo</span>
                    </div>
                    <input
                      type="range"
                      className="range-slider"
                      min={6}
                      max={84}
                      step={6}
                      value={termMonths}
                      onChange={(e) => setTermMonths(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="new-loan-collateral">
                    Collateral / Security
                  </label>
                  <input
                    id="new-loan-collateral"
                    type="text"
                    className="form-input"
                    value={collateral}
                    onChange={(e) => setCollateral(e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={autoPay}
                      onChange={(e) => setAutoPay(e.target.checked)}
                    />
                    Enroll in ACH Auto-Pay
                  </label>

                  <div className="segmented">
                    <button
                      type="button"
                      className={initialStatus === 'active' ? 'active' : ''}
                      onClick={() => setInitialStatus('active')}
                    >
                      Disburse Now
                    </button>
                    <button
                      type="button"
                      className={initialStatus === 'pending' ? 'active' : ''}
                      onClick={() => setInitialStatus('pending')}
                    >
                      Save for Review
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="modal-footer">
            {step === 2 && (
              <button
                type="button"
                className="btn btn-secondary"
                style={{ marginRight: 'auto' }}
                onClick={() => setStep(1)}
              >
                Back
              </button>
            )}
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            {step === 1 ? (
              <button
                id="new-loan-next-btn"
                type="button"
                className="btn btn-primary"
                onClick={() => setStep(2)}
              >
                Configure Terms <ArrowRight size={16} />
              </button>
            ) : (
              <button id="new-loan-submit-btn" type="submit" className="btn btn-emerald">
                <CheckCircle2 size={16} />
                {initialStatus === 'active' ? 'Originate & Disburse' : 'Submit Application'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export function RecordPaymentModal({ loan, borrower, onClose, onConfirm }) {
  const regularEmi = useMemo(
    () => Math.round(calculateEMI(loan.principal, loan.apr, loan.termMonths) * 100) / 100,
    [loan.principal, loan.apr, loan.termMonths]
  );

  const defaultAmt = Math.min(regularEmi, loan.remainingBalance);
  const [amount, setAmount] = useState(defaultAmt);
  const [method, setMethod] = useState(loan.autoPay ? 'ACH Auto-Pay' : 'ACH Bank Transfer');

  const monthlyInterest = Math.round(((loan.remainingBalance * (loan.apr / 100)) / 12) * 100) / 100;
  const interestPart = Math.min(amount, monthlyInterest);
  const principalPart = Math.max(0, Math.min(loan.remainingBalance, amount - interestPart));
  const newBalance = Math.max(0, Math.round((loan.remainingBalance - principalPart) * 100) / 100);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (amount <= 0) return;
    onConfirm({
      loanId: loan.id,
      amount: Math.round(amount * 100) / 100,
      principalPart: Math.round(principalPart * 100) / 100,
      interestPart: Math.round(interestPart * 100) / 100,
      method,
    });
  };

  return (
    <div className="backdrop center" onClick={onClose} role="dialog" aria-modal="true" aria-label="Record loan payment">
      <div className="modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Record Payment</h2>
            <p style={{ fontSize: '0.8rem', color: '#64748B', marginTop: 2 }}>
              {loan.id} · {borrower?.name}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn btn-sm ${Math.abs(amount - defaultAmt) < 1 ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setAmount(defaultAmt)}
              >
                Regular EMI ({formatCurrency(defaultAmt)})
              </button>
              <button
                type="button"
                className={`btn btn-sm ${Math.abs(amount - Math.min(loan.remainingBalance, defaultAmt + 500)) < 1 ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setAmount(Math.min(loan.remainingBalance, Math.round((defaultAmt + 500) * 100) / 100))}
              >
                +$500 Extra Principal
              </button>
              <button
                type="button"
                className={`btn btn-sm ${Math.abs(amount - (loan.remainingBalance + monthlyInterest)) < 1 ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setAmount(Math.round((loan.remainingBalance + monthlyInterest) * 100) / 100)}
              >
                Full Payoff
              </button>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="payment-amount-input">
                Payment Amount (USD)
              </label>
              <input
                id="payment-amount-input"
                type="number"
                step="0.01"
                min="1"
                max={loan.remainingBalance + monthlyInterest + 1}
                className="form-input mono"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="payment-method-select">
                Payment Rail / Method
              </label>
              <select
                id="payment-method-select"
                className="form-select"
                value={method}
                onChange={(e) => setMethod(e.target.value)}
              >
                <option value="ACH Auto-Pay">ACH Auto-Pay</option>
                <option value="ACH Bank Transfer">ACH Bank Transfer</option>
                <option value="Wire Transfer">Instant Wire Transfer</option>
                <option value="Debit Card">Debit Card</option>
              </select>
            </div>

            <div
              style={{
                padding: 14,
                borderRadius: 12,
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                fontSize: '0.82rem',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Applied to Principal</span>
                <strong className="mono" style={{ color: '#2563EB' }}>{formatCurrency(principalPart)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Applied to Interest</span>
                <strong className="mono" style={{ color: '#D97706' }}>{formatCurrency(interestPart)}</strong>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: 6,
                  borderTop: '1px solid #E2E8F0',
                }}
              >
                <span style={{ fontWeight: 700, color: '#0F172A' }}>New Remaining Balance</span>
                <strong className="mono" style={{ color: newBalance === 0 ? '#059669' : '#0F172A' }}>
                  {formatCurrency(newBalance)} {newBalance === 0 && '(Paid Off!)'}
                </strong>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button id="confirm-payment-btn" type="submit" className="btn btn-emerald">
              <CreditCard size={16} />
              Collect {formatCurrency(amount)}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AddBorrowerModal({ onClose, onAddBorrower }) {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('Austin, TX');
  const [creditScore, setCreditScore] = useState(745);
  const [annualIncome, setAnnualIncome] = useState(135000);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    const palette = ['#2563EB', '#10B981', '#0EA5E9', '#F59E0B', '#F97316', '#14B8A6'];
    onAddBorrower({
      name: name.trim(),
      company: company.trim() || 'Individual Borrower',
      email: email.trim(),
      phone: phone.trim() || '(555) 234-8910',
      location: location.trim() || 'United States',
      creditScore: Number(creditScore),
      annualIncome: Number(annualIncome),
      dti: Math.max(15, Math.min(44, Math.round(52 - creditScore / 22))),
      onTimeStreak: 0,
      avatarBg: palette[Math.floor(Math.random() * palette.length)],
    });
  };

  return (
    <div className="backdrop center" onClick={onClose} role="dialog" aria-modal="true" aria-label="Add new borrower">
      <div className="modal" style={{ maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Add New Borrower</h2>
            <p style={{ fontSize: '0.8rem', color: '#64748B', marginTop: 2 }}>
              Create a borrower profile for immediate loan origination
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="brw-name">Full Name</label>
                <input
                  id="brw-name"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jordan Rivera"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="brw-company">Company / Role</label>
                <input
                  id="brw-company"
                  className="form-input"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Rivera Studio LLC"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="brw-email">Email</label>
                <input
                  id="brw-email"
                  type="email"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jordan@company.com"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="brw-phone">Phone</label>
                <input
                  id="brw-phone"
                  className="form-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(415) 555-0192"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="brw-location">City, State</label>
                <input
                  id="brw-location"
                  className="form-input"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="brw-income">Annual Income ($)</label>
                <input
                  id="brw-income"
                  type="number"
                  min={20000}
                  step={5000}
                  className="form-input mono"
                  value={annualIncome}
                  onChange={(e) => setAnnualIncome(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="slider-group" style={{ marginBottom: 4 }}>
              <div className="slider-header">
                <label className="form-label" style={{ marginBottom: 0 }}>Verified Credit Score</label>
                <span className="slider-val emerald">{creditScore}</span>
              </div>
              <input
                type="range"
                className="range-slider emerald"
                min={580}
                max={850}
                value={creditScore}
                onChange={(e) => setCreditScore(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button id="confirm-add-borrower-btn" type="submit" className="btn btn-primary">
              <UserPlus size={16} />
              Create Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function QuickSearchModal({ loans, borrowers, onClose, onSelectLoan, onGoToTab }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const matchingLoans = useMemo(() => {
    if (!q) return loans.slice(0, 5);
    return loans.filter((l) => {
      const b = borrowers.find((x) => x.id === l.borrowerId);
      return (
        l.id.toLowerCase().includes(q) ||
        l.title.toLowerCase().includes(q) ||
        (b && b.name.toLowerCase().includes(q)) ||
        (b && b.company.toLowerCase().includes(q))
      );
    });
  }, [loans, borrowers, q]);

  return (
    <div className="backdrop center" onClick={onClose} role="dialog" aria-modal="true" aria-label="Quick search">
      <div className="modal" style={{ maxWidth: 540 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ padding: '14px 18px', borderBottom: '1px solid #EEF2F6', display: 'flex', alignItems: 'center', gap: 10 }}>
          <Search size={18} color="#64748B" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search loans by ID, purpose, borrower, or company..."
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontSize: '0.95rem',
              color: '#0F172A',
            }}
          />
          <button type="button" className="icon-btn ghost" onClick={onClose} aria-label="Close search">
            <X size={17} />
          </button>
        </div>

        <div className="modal-body" style={{ padding: '14px 18px', maxHeight: 380 }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94A3B8', marginBottom: 8 }}>
            Loans ({matchingLoans.length})
          </div>
          {matchingLoans.length === 0 ? (
            <div style={{ padding: '24px 0', textAlign: 'center', color: '#64748B', fontSize: '0.88rem' }}>
              No matching loans found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {matchingLoans.map((loan) => {
                const borrower = borrowers.find((b) => b.id === loan.borrowerId);
                const statusMeta = getStatusMeta(loan.status);
                return (
                  <button
                    key={loan.id}
                    type="button"
                    className="due-row"
                    style={{ width: '100%', textAlign: 'left', cursor: 'pointer' }}
                    onClick={() => {
                      onSelectLoan(loan);
                      onClose();
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0F172A' }}>
                        {loan.title}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: '#64748B', marginTop: 2 }}>
                        <span className="mono">{loan.id}</span> · {borrower?.name}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="mono" style={{ fontWeight: 700, fontSize: '0.86rem' }}>
                        {formatCurrency(loan.remainingBalance)}
                      </span>
                      <span
                        className="status-pill"
                        style={{ background: statusMeta.bg, color: statusMeta.color }}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div
            style={{
              marginTop: 14,
              paddingTop: 12,
              borderTop: '1px solid #EEF2F6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ fontSize: '0.78rem', color: '#64748B', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={14} color="#2563EB" /> Want to model a new rate?
            </span>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => {
                onGoToTab('simulator');
                onClose();
              }}
            >
              Open Payoff Simulator
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
