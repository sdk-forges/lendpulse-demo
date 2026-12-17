import React, { useMemo, useState } from 'react';
import {
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  Mail,
  Phone,
  Shield,
  X,
  XCircle,
} from 'lucide-react';
import {
  LOAN_TYPES,
  calculateEMI,
  downloadCSV,
  formatCurrency,
  formatDate,
  generateAmortizationSchedule,
  getCreditBand,
  getStatusMeta,
} from '../data/seedData.js';
import { ProgressRing } from './Charts.jsx';

export default function LoanDetailDrawer({
  loan,
  borrower,
  payments = [],
  onClose,
  onOpenPayment,
  onApprove,
  onDecline,
  onSendReminder,
  onToggleAutoPay,
}) {
  const [tab, setTab] = useState('overview');

  const typeMeta = LOAN_TYPES[loan.type] || LOAN_TYPES.personal;
  const statusMeta = getStatusMeta(loan.status);
  const creditBand = getCreditBand(borrower?.creditScore || 720);

  const emi = useMemo(
    () => calculateEMI(loan.principal, loan.apr, loan.termMonths),
    [loan.principal, loan.apr, loan.termMonths]
  );

  const amortization = useMemo(
    () =>
      generateAmortizationSchedule(
        loan.principal,
        loan.apr,
        loan.termMonths,
        0,
        loan.paidInstallments,
        loan.originationDate
      ),
    [loan.principal, loan.apr, loan.termMonths, loan.paidInstallments, loan.originationDate]
  );

  const loanPayments = useMemo(
    () => payments.filter((p) => p.loanId === loan.id),
    [payments, loan.id]
  );

  const paidPercent =
    loan.principal > 0
      ? Math.round(((loan.principal - loan.remainingBalance) / loan.principal) * 100)
      : 100;

  const handleExportCSV = () => {
    const rows = [
      ['Installment #', 'Due Date', 'Payment ($)', 'Principal ($)', 'Interest ($)', 'Remaining Balance ($)', 'Status'],
      ...amortization.schedule.map((row) => [
        row.month,
        row.date,
        row.payment.toFixed(2),
        row.principal.toFixed(2),
        row.interest.toFixed(2),
        row.balance.toFixed(2),
        row.status.toUpperCase(),
      ]),
    ];
    downloadCSV(`${loan.id}-amortization-schedule.csv`, rows);
  };

  return (
    <div className="backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={`Loan ${loan.id} details`}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
              <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748B' }}>
                {loan.id}
              </span>
              <span
                className="status-pill"
                style={{ background: statusMeta.bg, color: statusMeta.color }}
              >
                <span className="status-dot" style={{ background: statusMeta.dot }} />
                {statusMeta.label}
              </span>
              <span
                className="type-pill"
                style={{ background: typeMeta.bg, color: typeMeta.text }}
              >
                {typeMeta.label}
              </span>
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A' }}>{loan.title}</h2>
            <p style={{ fontSize: '0.84rem', color: '#64748B', marginTop: 3 }}>
              {borrower?.name} · {borrower?.company}
            </p>
          </div>
          <button
            id="close-loan-drawer"
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close loan details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {/* Summary Hero Strip */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              padding: 18,
              borderRadius: 16,
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              marginBottom: 16,
            }}
          >
            <div>
              <div style={{ fontSize: '0.76rem', color: '#64748B', fontWeight: 600 }}>
                Remaining Principal
              </div>
              <div className="mono" style={{ fontSize: '1.7rem', fontWeight: 800, color: '#0F172A', marginTop: 2 }}>
                {formatCurrency(loan.remainingBalance)}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: 4 }}>
                of <strong className="mono">{formatCurrency(loan.principal)}</strong> original ·{' '}
                <strong>
                  {loan.paidInstallments}/{loan.termMonths}
                </strong>{' '}
                months paid
              </div>
            </div>
            <ProgressRing
              percent={paidPercent}
              size={80}
              stroke={8}
              color={loan.status === 'past_due' ? '#F43F5E' : '#10B981'}
            />
          </div>

          {/* Contextual Action Buttons */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
            {(loan.status === 'active' || loan.status === 'past_due') && (
              <button
                id="drawer-record-payment-btn"
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onOpenPayment(loan)}
              >
                <CreditCard size={15} />
                Record Payment
              </button>
            )}
            {loan.status === 'pending' && (
              <>
                <button
                  id="drawer-approve-loan-btn"
                  type="button"
                  className="btn btn-emerald btn-sm"
                  onClick={() => onApprove(loan.id)}
                >
                  <CheckCircle2 size={15} />
                  Approve & Disburse
                </button>
                <button
                  id="drawer-decline-loan-btn"
                  type="button"
                  className="btn btn-danger-soft btn-sm"
                  onClick={() => onDecline(loan.id)}
                >
                  <XCircle size={15} />
                  Decline
                </button>
              </>
            )}
            {loan.status === 'past_due' && (
              <button
                id="drawer-send-reminder-btn"
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onSendReminder(loan, borrower)}
              >
                <Bell size={15} />
                Send Friendly Reminder
              </button>
            )}
            <button
              id="drawer-export-csv-btn"
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleExportCSV}
            >
              <Download size={15} />
              Export Schedule CSV
            </button>
          </div>

          {/* Sub-Tabs */}
          <div className="segmented" style={{ marginBottom: 18, width: '100%' }}>
            <button
              type="button"
              style={{ flex: 1 }}
              className={tab === 'overview' ? 'active' : ''}
              onClick={() => setTab('overview')}
            >
              Overview & Terms
            </button>
            <button
              type="button"
              style={{ flex: 1 }}
              className={tab === 'schedule' ? 'active' : ''}
              onClick={() => setTab('schedule')}
            >
              Schedule ({amortization.schedule.length})
            </button>
            <button
              type="button"
              style={{ flex: 1 }}
              className={tab === 'payments' ? 'active' : ''}
              onClick={() => setTab('payments')}
            >
              Payments ({loanPayments.length})
            </button>
          </div>

          {tab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: 10,
                }}
              >
                {[
                  { label: 'Monthly Installment (EMI)', value: formatCurrency(emi) },
                  { label: 'Interest Rate (APR)', value: `${loan.apr.toFixed(2)}%` },
                  { label: 'Next Payment Due', value: loan.status === 'paid_off' ? 'Settled' : formatDate(loan.nextDueDate) },
                  { label: 'Origination Date', value: formatDate(loan.originationDate) },
                  { label: 'Projected Total Interest', value: formatCurrency(amortization.totalInterest) },
                  { label: 'Collateral / Backing', value: loan.collateral || 'Unsecured' },
                ].map((item) => (
                  <div
                    key={item.label}
                    style={{
                      padding: 13,
                      borderRadius: 12,
                      border: '1px solid #EEF2F6',
                      background: '#FFFFFF',
                    }}
                  >
                    <div style={{ fontSize: '0.73rem', color: '#64748B', fontWeight: 600 }}>
                      {item.label}
                    </div>
                    <div
                      className="tabular"
                      style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0F172A', marginTop: 4 }}
                    >
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Auto-Pay Setting */}
              {loan.status !== 'paid_off' && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 16px',
                    borderRadius: 14,
                    background: loan.autoPay ? '#ECFDF5' : '#F8FAFC',
                    border: `1px solid ${loan.autoPay ? '#A7F3D0' : '#E2E8F0'}`,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0F172A' }}>
                      ACH Auto-Pay {loan.autoPay ? 'Enabled' : 'Paused'}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: '#475569', marginTop: 2 }}>
                      Automatically debit {formatCurrency(emi)} on due date
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${loan.autoPay ? 'btn-secondary' : 'btn-emerald'}`}
                    onClick={() => onToggleAutoPay(loan.id)}
                  >
                    {loan.autoPay ? 'Pause Auto-Pay' : 'Enable Auto-Pay'}
                  </button>
                </div>
              )}

              {/* Borrower Snapshot Card */}
              {borrower && (
                <div
                  style={{
                    padding: 16,
                    borderRadius: 14,
                    border: '1px solid #E2E8F0',
                    background: '#FFFFFF',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 12,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                      <div className="avatar-circle" style={{ background: borrower.avatarBg }}>
                        {borrower.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{borrower.name}</div>
                        <div style={{ fontSize: '0.76rem', color: '#64748B' }}>{borrower.location}</div>
                      </div>
                    </div>
                    <span
                      className="status-pill"
                      style={{ background: creditBand.bg, color: creditBand.color }}
                    >
                      <Shield size={13} />
                      {borrower.creditScore} · {creditBand.label}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      gap: 16,
                      flexWrap: 'wrap',
                      fontSize: '0.79rem',
                      color: '#475569',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Mail size={14} color="#64748B" /> {borrower.email}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Phone size={14} color="#64748B" /> {borrower.phone}
                    </span>
                  </div>
                </div>
              )}

              {loan.notes && (
                <div
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: '#FFFBEB',
                    border: '1px solid #FDE68A',
                    fontSize: '0.83rem',
                    color: '#92400E',
                    lineHeight: 1.5,
                  }}
                >
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <FileText size={14} /> Underwriting Notes
                  </strong>
                  {loan.notes}
                </div>
              )}
            </div>
          )}

          {tab === 'schedule' && (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table" style={{ minWidth: 480 }}>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Due Date</th>
                    <th>Payment</th>
                    <th>Principal</th>
                    <th>Interest</th>
                    <th>Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {amortization.schedule.map((row) => (
                    <tr
                      key={row.month}
                      style={{
                        background:
                          row.status === 'paid'
                            ? '#F8FAFC'
                            : row.status === 'next'
                            ? '#EFF6FF'
                            : 'transparent',
                      }}
                    >
                      <td className="mono" style={{ fontWeight: 700, fontSize: '0.8rem' }}>
                        {row.status === 'paid' ? (
                          <span style={{ color: '#10B981', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                            <Check size={13} /> {row.month}
                          </span>
                        ) : (
                          row.month
                        )}
                      </td>
                      <td style={{ fontSize: '0.8rem', color: '#475569' }}>{formatDate(row.date)}</td>
                      <td className="mono" style={{ fontWeight: 600, fontSize: '0.8rem' }}>
                        {formatCurrency(row.payment)}
                      </td>
                      <td className="mono" style={{ color: '#2563EB', fontSize: '0.8rem' }}>
                        {formatCurrency(row.principal)}
                      </td>
                      <td className="mono" style={{ color: '#D97706', fontSize: '0.8rem' }}>
                        {formatCurrency(row.interest)}
                      </td>
                      <td className="mono" style={{ fontWeight: 600, fontSize: '0.8rem' }}>
                        {formatCurrency(row.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'payments' && (
            <div className="due-list">
              {loanPayments.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 16px', color: '#64748B', fontSize: '0.88rem' }}>
                  <Calendar size={28} style={{ marginBottom: 8, opacity: 0.5 }} />
                  <div>No payments recorded for this loan yet.</div>
                </div>
              ) : (
                loanPayments.map((txn) => (
                  <div key={txn.id} className="due-row">
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0F172A' }}>
                        {txn.method}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: '#64748B', marginTop: 2 }}>
                        <span className="mono">{txn.id}</span> · {formatDate(txn.date)}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div className="mono" style={{ fontWeight: 700, color: '#059669' }}>
                        +{formatCurrency(txn.amount)}
                      </div>
                      <div style={{ fontSize: '0.73rem', color: '#64748B' }}>
                        P: {formatCurrency(txn.principalPart)} · I: {formatCurrency(txn.interestPart)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
