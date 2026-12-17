import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Bell,
  Briefcase,
  Calculator,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Download,
  Flame,
  LayoutDashboard,
  LogOut,
  Percent,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  DEMO_PERSONAS,
  INITIAL_BORROWERS,
  INITIAL_CASHFLOW,
  INITIAL_LOANS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
  LOAN_TYPES,
  calculateEMI,
  downloadCSV,
  formatCurrency,
  formatDate,
  getCreditBand,
  getStatusMeta,
} from './data/seedData.js';
import LoginScreen from './components/LoginScreen.jsx';
import { CashFlowChart, PortfolioDonutChart, Sparkline } from './components/Charts.jsx';
import LoanDetailDrawer from './components/LoanDetailDrawer.jsx';
import {
  AddBorrowerModal,
  NewLoanModal,
  QuickSearchModal,
  RecordPaymentModal,
} from './components/Modals.jsx';
import SimulatorView from './components/SimulatorView.jsx';

const STORAGE_KEY = 'lendpulse_demo_state_v1';

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const saved = useMemo(() => loadSavedState(), []);

  const [user, setUser] = useState(saved?.user || null);
  const [activeTab, setActiveTab] = useState('overview');
  const [borrowers, setBorrowers] = useState(saved?.borrowers || INITIAL_BORROWERS);
  const [loans, setLoans] = useState(saved?.loans || INITIAL_LOANS);
  const [payments, setPayments] = useState(saved?.payments || INITIAL_PAYMENTS);
  const [cashflow, setCashflow] = useState(saved?.cashflow || INITIAL_CASHFLOW);
  const [notifications, setNotifications] = useState(saved?.notifications || INITIAL_NOTIFICATIONS);

  // Filters & view state
  const [chartRange, setChartRange] = useState('12M');
  const [loanStatusFilter, setLoanStatusFilter] = useState('all');
  const [loanTypeFilter, setLoanTypeFilter] = useState('all');
  const [loanSearch, setLoanSearch] = useState('');
  const [borrowerSearch, setBorrowerSearch] = useState('');
  const [paymentTab, setPaymentTab] = useState('upcoming');

  // Overlays & modals
  const [selectedLoanId, setSelectedLoanId] = useState(null);
  const [paymentModalLoan, setPaymentModalLoan] = useState(null);
  const [showNewLoanModal, setShowNewLoanModal] = useState(false);
  const [newLoanDraft, setNewLoanDraft] = useState(null);
  const [showAddBorrowerModal, setShowAddBorrowerModal] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Persist demo state
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ user, borrowers, loans, payments, cashflow, notifications })
      );
    } catch {
      // ignore quota errors
    }
  }, [user, borrowers, loans, payments, cashflow, notifications]);

  // Global keyboard shortcut Cmd/Ctrl + K
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && user) {
        e.preventDefault();
        setShowSearchModal((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setShowSearchModal(false);
        setShowNotifDrawer(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [user]);

  const pushToast = (message, tone = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const addNotification = (title, message, type = 'info') => {
    setNotifications((prev) => [
      { id: `NTF-${Date.now()}`, title, message, type, time: 'Just now', read: false },
      ...prev,
    ]);
  };

  // Computed KPIs
  const metrics = useMemo(() => {
    const totalOriginated = loans.reduce((acc, l) => acc + l.principal, 0);
    const activeLoans = loans.filter((l) => l.status === 'active' || l.status === 'past_due');
    const outstandingPrincipal = activeLoans.reduce((acc, l) => acc + l.remainingBalance, 0);
    const weightedApr =
      activeLoans.length > 0
        ? activeLoans.reduce((acc, l) => acc + l.apr * l.remainingBalance, 0) /
          Math.max(1, outstandingPrincipal)
        : 0;
    const pastDueCount = loans.filter((l) => l.status === 'past_due').length;
    const pendingCount = loans.filter((l) => l.status === 'pending').length;
    const onTimeRate =
      activeLoans.length > 0
        ? (((activeLoans.length - pastDueCount) / activeLoans.length) * 100).toFixed(1)
        : '100.0';

    const byType = Object.values(LOAN_TYPES)
      .map((t) => ({
        id: t.id,
        label: t.shortLabel,
        color: t.color,
        value: loans.filter((l) => l.type === t.id).reduce((sum, l) => sum + l.principal, 0),
      }))
      .filter((s) => s.value > 0)
      .sort((a, b) => b.value - a.value);

    return {
      totalOriginated,
      outstandingPrincipal,
      weightedApr,
      pastDueCount,
      pendingCount,
      activeCount: activeLoans.length,
      onTimeRate,
      byType,
    };
  }, [loans]);

  const borrowerMap = useMemo(() => {
    const map = {};
    borrowers.forEach((b) => {
      map[b.id] = b;
    });
    return map;
  }, [borrowers]);

  const selectedLoan = useMemo(
    () => loans.find((l) => l.id === selectedLoanId) || null,
    [loans, selectedLoanId]
  );

  const filteredLoans = useMemo(() => {
    const q = loanSearch.trim().toLowerCase();
    return loans.filter((l) => {
      if (loanStatusFilter !== 'all' && l.status !== loanStatusFilter) return false;
      if (loanTypeFilter !== 'all' && l.type !== loanTypeFilter) return false;
      if (!q) return true;
      const b = borrowerMap[l.borrowerId];
      return (
        l.id.toLowerCase().includes(q) ||
        l.title.toLowerCase().includes(q) ||
        (b && b.name.toLowerCase().includes(q)) ||
        (b && b.company.toLowerCase().includes(q))
      );
    });
  }, [loans, loanStatusFilter, loanTypeFilter, loanSearch, borrowerMap]);

  const upcomingLoans = useMemo(
    () =>
      loans
        .filter((l) => l.status === 'active' || l.status === 'past_due')
        .sort((a, b) => {
          if (a.status === 'past_due' && b.status !== 'past_due') return -1;
          if (b.status === 'past_due' && a.status !== 'past_due') return 1;
          return a.nextDueDate.localeCompare(b.nextDueDate);
        }),
    [loans]
  );

  const filteredBorrowers = useMemo(() => {
    const q = borrowerSearch.trim().toLowerCase();
    if (!q) return borrowers;
    return borrowers.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.company.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q)
    );
  }, [borrowers, borrowerSearch]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Handlers
  const handleLogin = (persona) => {
    setUser(persona);
    setActiveTab(persona.defaultTab || 'overview');
    pushToast(`Signed in as ${persona.name} (${persona.role})`, 'info');
  };

  const handleLogout = () => {
    setUser(null);
    setSelectedLoanId(null);
  };

  const handleResetDemo = () => {
    setBorrowers(INITIAL_BORROWERS);
    setLoans(INITIAL_LOANS);
    setPayments(INITIAL_PAYMENTS);
    setCashflow(INITIAL_CASHFLOW);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSelectedLoanId(null);
    pushToast('Demo portfolio reset to fresh sample data.', 'info');
  };

  const handleCreateLoan = (draft) => {
    const newId = `LN-2026-${Math.floor(1000 + Math.random() * 8900)}`;
    const today = new Date().toISOString().slice(0, 10);
    const nextDate = new Date();
    nextDate.setMonth(nextDate.getMonth() + 1);
    const nextDue = nextDate.toISOString().slice(0, 10);

    const newLoan = {
      id: newId,
      borrowerId: draft.borrowerId,
      title: draft.title,
      type: draft.type,
      principal: draft.principal,
      remainingBalance: draft.principal,
      apr: draft.apr,
      termMonths: draft.termMonths,
      paidInstallments: 0,
      status: draft.status,
      originationDate: today,
      nextDueDate: nextDue,
      autoPay: draft.autoPay,
      collateral: draft.collateral,
      notes: 'Originated via LendPulse instant underwriting workflow.',
    };

    setLoans((prev) => [newLoan, ...prev]);
    setShowNewLoanModal(false);
    setNewLoanDraft(null);
    setActiveTab('loans');
    setSelectedLoanId(newId);

    const borrower = borrowerMap[draft.borrowerId];
    addNotification(
      draft.status === 'active' ? 'New loan disbursed' : 'Loan submitted for review',
      `${formatCurrency(draft.principal)} ${LOAN_TYPES[draft.type].shortLabel} loan for ${borrower?.name || 'client'}.`,
      'success'
    );
    pushToast(`Created ${newId} (${formatCurrency(draft.principal)})`, 'success');
  };

  const handleConfirmPayment = ({ loanId, amount, principalPart, interestPart, method }) => {
    const loan = loans.find((l) => l.id === loanId);
    if (!loan) return;
    const borrower = borrowerMap[loan.borrowerId];
    const newBalance = Math.max(0, Math.round((loan.remainingBalance - principalPart) * 100) / 100);
    const isPaidOff = newBalance <= 0.05;

    const nextDue = new Date(loan.nextDueDate + 'T12:00:00');
    nextDue.setMonth(nextDue.getMonth() + 1);

    setLoans((prev) =>
      prev.map((l) =>
        l.id === loanId
          ? {
              ...l,
              remainingBalance: isPaidOff ? 0 : newBalance,
              paidInstallments: Math.min(l.termMonths, l.paidInstallments + 1),
              status: isPaidOff ? 'paid_off' : 'active',
              nextDueDate: isPaidOff ? l.nextDueDate : nextDue.toISOString().slice(0, 10),
            }
          : l
      )
    );

    const txn = {
      id: `TXN-${Math.floor(10000 + Math.random() * 89999)}`,
      loanId,
      borrowerId: loan.borrowerId,
      date: new Date().toISOString().slice(0, 10),
      amount,
      principalPart,
      interestPart,
      method,
      status: 'completed',
    };

    setPayments((prev) => [txn, ...prev]);
    setCashflow((prev) =>
      prev.map((item, idx) =>
        idx === prev.length - 1
          ? {
              ...item,
              principal: Math.round(item.principal + principalPart),
              interest: Math.round(item.interest + interestPart),
            }
          : item
      )
    );

    if (borrower) {
      setBorrowers((prev) =>
        prev.map((b) => (b.id === borrower.id ? { ...b, onTimeStreak: b.onTimeStreak + 1 } : b))
      );
    }

    setPaymentModalLoan(null);
    addNotification(
      isPaidOff ? 'Loan Paid Off in Full!' : 'Payment Collected',
      `${formatCurrency(amount)} received from ${borrower?.name || 'borrower'} (${loanId}).`,
      'success'
    );
    pushToast(
      isPaidOff
        ? `🎉 ${loanId} is officially paid off!`
        : `Collected ${formatCurrency(amount)} for ${loanId}`,
      'success'
    );
  };

  const handleApproveLoan = (loanId) => {
    setLoans((prev) =>
      prev.map((l) => (l.id === loanId ? { ...l, status: 'active' } : l))
    );
    addNotification('Loan Approved & Disbursed', `${loanId} moved to Active portfolio.`, 'success');
    pushToast(`${loanId} approved and funds disbursed!`, 'success');
  };

  const handleDeclineLoan = (loanId) => {
    setLoans((prev) => prev.filter((l) => l.id !== loanId));
    setSelectedLoanId(null);
    pushToast(`Application ${loanId} declined and archived.`, 'warning');
  };

  const handleSendReminder = (loan, borrower) => {
    addNotification(
      'Payment Reminder Sent',
      `Courtesy email & SMS dispatched to ${borrower?.name} for ${loan.id}.`,
      'info'
    );
    pushToast(`Friendly reminder sent to ${borrower?.email}`, 'info');
  };

  const handleToggleAutoPay = (loanId) => {
    setLoans((prev) =>
      prev.map((l) => (l.id === loanId ? { ...l, autoPay: !l.autoPay } : l))
    );
    pushToast('Updated Auto-Pay preference.', 'info');
  };

  const handleAddBorrower = (data) => {
    const id = `BRW-${Math.floor(200 + Math.random() * 799)}`;
    const newBorrower = {
      id,
      ...data,
      joinedDate: new Date().toISOString().slice(0, 10),
    };
    setBorrowers((prev) => [newBorrower, ...prev]);
    setShowAddBorrowerModal(false);
    pushToast(`Added borrower profile for ${data.name}`, 'success');
  };

  const handleExportPaymentsCSV = () => {
    const rows = [
      ['Transaction ID', 'Loan ID', 'Borrower', 'Date', 'Amount ($)', 'Principal ($)', 'Interest ($)', 'Method'],
      ...payments.map((p) => [
        p.id,
        p.loanId,
        borrowerMap[p.borrowerId]?.name || p.borrowerId,
        p.date,
        p.amount.toFixed(2),
        p.principalPart.toFixed(2),
        p.interestPart.toFixed(2),
        p.method,
      ]),
    ];
    downloadCSV('lendpulse-payment-ledger.csv', rows);
    pushToast('Exported payment ledger CSV.', 'info');
  };

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'loans', label: 'Loans', icon: Briefcase, badge: metrics.pendingCount > 0 ? metrics.pendingCount : null, badgeColor: 'blue' },
    { id: 'borrowers', label: 'Borrowers', icon: Users },
    { id: 'payments', label: 'Payments', icon: CreditCard, badge: metrics.pastDueCount > 0 ? metrics.pastDueCount : null },
    { id: 'simulator', label: 'Simulator', icon: Calculator },
  ];

  const pageHeaders = {
    overview: {
      title: `Good morning, ${user.name.split(' ')[0]}`,
      subtitle: 'Here is how your lending portfolio is performing today.',
    },
    loans: {
      title: 'Loan Portfolio',
      subtitle: 'Inspect schedules, approve pending applications, and collect repayments.',
    },
    borrowers: {
      title: 'Borrower Directory',
      subtitle: 'Monitor credit scores, DTI health, and active borrowing relationships.',
    },
    payments: {
      title: 'Payments & Collections',
      subtitle: 'Collect upcoming installments, resolve past-due balances, and export receipts.',
    },
    simulator: {
      title: 'Smart Loan Simulator',
      subtitle: 'Calculate monthly EMIs and model accelerated extra-payment payoffs.',
    },
  };

  const chartSliceData = chartRange === '6M' ? cashflow.slice(-6) : cashflow;

  return (
    <div className="app-shell">
      {/* Desktop Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark" style={{ width: 38, height: 38, borderRadius: 11 }}>
            <TrendingUp size={20} strokeWidth={2.5} />
          </div>
          <div>
            <div className="sidebar-brand-title">LendPulse</div>
            <div className="sidebar-brand-sub">Demo Lending Suite</div>
          </div>
        </div>

        <button
          id="sidebar-new-loan-btn"
          type="button"
          className="btn btn-primary btn-block"
          style={{ marginBottom: 14 }}
          onClick={() => {
            setNewLoanDraft(null);
            setShowNewLoanModal(true);
          }}
        >
          <Plus size={17} strokeWidth={2.5} />
          New Loan
        </button>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                type="button"
                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
                {item.badge && (
                  <span className={`nav-badge ${item.badgeColor || ''}`}>{item.badge}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-promo">
          <div className="sidebar-promo-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={14} color="#2563EB" /> Interactive Sandbox
          </div>
          <div className="sidebar-promo-desc">
            Changes persist locally in your browser. Reset anytime for a fresh portfolio.
          </div>
          <button
            id="reset-demo-btn"
            type="button"
            className="btn btn-secondary btn-sm btn-block"
            onClick={handleResetDemo}
          >
            <RotateCcw size={13} /> Reset Demo Data
          </button>
        </div>

        <div className="sidebar-user">
          <div className="avatar-circle" style={{ background: user.avatarBg }}>
            {user.initials || user.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="sidebar-user-meta">
            <div className="sidebar-user-name">{user.name}</div>
            <div className="sidebar-user-role">{user.role}</div>
          </div>
          <button
            id="logout-btn"
            type="button"
            className="icon-btn ghost"
            title="Switch persona / Sign out"
            aria-label="Sign out"
            onClick={handleLogout}
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <div className="mobile-brand">
              <div className="brand-mark" style={{ width: 34, height: 34, borderRadius: 10 }}>
                <TrendingUp size={18} strokeWidth={2.5} />
              </div>
              <span className="brand-name" style={{ fontSize: '1.1rem' }}>LendPulse</span>
            </div>

            <div className="topbar-title-group">
              <h1>{pageHeaders[activeTab].title}</h1>
              <div className="topbar-subtitle">{pageHeaders[activeTab].subtitle}</div>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              id="global-search-trigger"
              type="button"
              className="search-trigger"
              onClick={() => setShowSearchModal(true)}
            >
              <Search size={16} />
              <span className="search-label">Search loans, borrowers...</span>
              <span className="kbd-hint">⌘K</span>
            </button>

            <button
              id="notif-bell-btn"
              type="button"
              className="icon-btn"
              aria-label="Notifications"
              onClick={() => {
                setShowNotifDrawer(true);
                setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
              }}
            >
              <Bell size={18} />
              {unreadCount > 0 && <span className="notif-dot" />}
            </button>

            <button
              id="topbar-new-loan-btn"
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setNewLoanDraft(null);
                setShowNewLoanModal(true);
              }}
            >
              <Plus size={16} />
              <span>New Loan</span>
            </button>

            <button
              type="button"
              className="icon-btn"
              title="Sign out / Switch Persona"
              aria-label="Sign out"
              onClick={handleLogout}
              style={{ display: 'inline-flex' }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </header>

        <main className="content-container">
          {/* ================= OVERVIEW TAB ================= */}
          {activeTab === 'overview' && (
            <>
              <div className="kpi-grid">
                <div className="kpi-card">
                  <div className="kpi-top">
                    <div className="kpi-icon" style={{ background: '#EFF6FF', color: '#2563EB' }}>
                      <Wallet size={20} />
                    </div>
                    <span className="kpi-trend up">
                      <ArrowUpRight size={13} /> +14.2%
                    </span>
                  </div>
                  <div>
                    <div className="kpi-label">Total Portfolio Originated</div>
                    <div className="kpi-value mono">{formatCurrency(metrics.totalOriginated)}</div>
                  </div>
                  <div className="kpi-bottom">
                    <span className="kpi-sub">{loans.length} total loans across 5 types</span>
                    <Sparkline data={[38, 44, 49, 53, 58, 66]} color="#2563EB" />
                  </div>
                </div>

                <div className="kpi-card">
                  <div className="kpi-top">
                    <div className="kpi-icon" style={{ background: '#F0F9FF', color: '#0284C7' }}>
                      <Briefcase size={20} />
                    </div>
                    <span className="kpi-trend up">{metrics.activeCount} active</span>
                  </div>
                  <div>
                    <div className="kpi-label">Active Outstanding Principal</div>
                    <div className="kpi-value mono">{formatCurrency(metrics.outstandingPrincipal)}</div>
                  </div>
                  <div className="kpi-bottom">
                    <span className="kpi-sub">{metrics.pendingCount} pending review</span>
                    <Sparkline data={[32, 36, 35, 39, 38, 41]} color="#0EA5E9" />
                  </div>
                </div>

                <div className="kpi-card">
                  <div className="kpi-top">
                    <div className="kpi-icon" style={{ background: '#ECFDF5', color: '#059669' }}>
                      <ShieldCheck size={20} />
                    </div>
                    <span className={`kpi-trend ${metrics.pastDueCount > 0 ? 'warn' : 'up'}`}>
                      {metrics.pastDueCount > 0 ? `${metrics.pastDueCount} past due` : 'All current'}
                    </span>
                  </div>
                  <div>
                    <div className="kpi-label">On-Time Portfolio Health</div>
                    <div className="kpi-value mono">{metrics.onTimeRate}%</div>
                  </div>
                  <div className="kpi-bottom">
                    <span className="kpi-sub">Collections velocity strong</span>
                    <Sparkline data={[91, 93, 94, 92, 96, 98]} color="#10B981" />
                  </div>
                </div>

                <div className="kpi-card">
                  <div className="kpi-top">
                    <div className="kpi-icon" style={{ background: '#FFFBEB', color: '#D97706' }}>
                      <Percent size={20} />
                    </div>
                    <span className="kpi-trend up">Yielding</span>
                  </div>
                  <div>
                    <div className="kpi-label">Weighted Average APR</div>
                    <div className="kpi-value mono">{metrics.weightedApr.toFixed(2)}%</div>
                  </div>
                  <div className="kpi-bottom">
                    <span className="kpi-sub">Fixed-rate amortized book</span>
                    <Sparkline data={[7.1, 7.3, 7.5, 7.4, 7.6, 7.7]} color="#F59E0B" />
                  </div>
                </div>
              </div>

              {/* Charts Row */}
              <div className="dashboard-grid">
                <div className="card">
                  <div className="card-header">
                    <div>
                      <div className="card-title">Monthly Cash Flow & Interest Yield</div>
                      <div className="card-subtitle">Hover bars to inspect principal vs. interest collected</div>
                    </div>
                    <div className="segmented">
                      <button
                        type="button"
                        className={chartRange === '6M' ? 'active' : ''}
                        onClick={() => setChartRange('6M')}
                      >
                        6 Months
                      </button>
                      <button
                        type="button"
                        className={chartRange === '12M' ? 'active' : ''}
                        onClick={() => setChartRange('12M')}
                      >
                        12 Months
                      </button>
                    </div>
                  </div>
                  <CashFlowChart data={chartSliceData} />
                </div>

                <div className="card">
                  <div className="card-header">
                    <div>
                      <div className="card-title">Portfolio Allocation</div>
                      <div className="card-subtitle">Breakdown by loan product category</div>
                    </div>
                  </div>
                  <PortfolioDonutChart slices={metrics.byType} total={metrics.totalOriginated} />
                </div>
              </div>

              {/* Action Queue & Pending Approvals */}
              <div className="dashboard-grid">
                <div className="card">
                  <div className="card-header">
                    <div>
                      <div className="card-title">Upcoming & Past-Due Installments</div>
                      <div className="card-subtitle">Record a payment in 1 click to update balances live</div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setActiveTab('payments')}
                    >
                      View All <ChevronRight size={15} />
                    </button>
                  </div>

                  <div className="due-list">
                    {upcomingLoans.slice(0, 5).map((loan) => {
                      const borrower = borrowerMap[loan.borrowerId];
                      const emi = calculateEMI(loan.principal, loan.apr, loan.termMonths);
                      const isPastDue = loan.status === 'past_due';
                      return (
                        <div key={loan.id} className="due-row">
                          <div
                            className="due-row-left"
                            style={{ cursor: 'pointer' }}
                            onClick={() => setSelectedLoanId(loan.id)}
                          >
                            <div
                              className="avatar-circle"
                              style={{ background: borrower?.avatarBg || '#2563EB' }}
                            >
                              {borrower?.name
                                .split(' ')
                                .map((n) => n[0])
                                .join('')
                                .slice(0, 2)}
                            </div>
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0F172A' }}>
                                {borrower?.name}{' '}
                                <span style={{ fontWeight: 500, color: '#64748B' }}>· {loan.title}</span>
                              </div>
                              <div style={{ fontSize: '0.76rem', color: isPastDue ? '#E11D48' : '#64748B', marginTop: 2, fontWeight: isPastDue ? 600 : 400 }}>
                                {isPastDue ? 'Past due since ' : 'Due '}
                                {formatDate(loan.nextDueDate)} · {loan.autoPay ? 'Auto-Pay On' : 'Manual Pay'}
                              </div>
                            </div>
                          </div>
                          <div className="due-row-right">
                            <span className="mono" style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                              {formatCurrency(Math.min(emi, loan.remainingBalance))}
                            </span>
                            <button
                              type="button"
                              className={`btn btn-sm ${isPastDue ? 'btn-primary' : 'btn-secondary'}`}
                              onClick={() => setPaymentModalLoan(loan)}
                            >
                              Collect
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <div>
                      <div className="card-title">Pending Underwriting Queue</div>
                      <div className="card-subtitle">Approve ready applications or inspect full terms</div>
                    </div>
                  </div>

                  <div className="due-list">
                    {loans.filter((l) => l.status === 'pending').length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '26px 12px', color: '#64748B' }}>
                        <CheckCircle2 size={28} color="#10B981" style={{ marginBottom: 8 }} />
                        <div style={{ fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>
                          All applications reviewed!
                        </div>
                        <div style={{ fontSize: '0.82rem', marginBottom: 12 }}>
                          Create a new demo loan to test the approval workflow.
                        </div>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setShowNewLoanModal(true)}
                        >
                          <Plus size={14} /> Originate Loan
                        </button>
                      </div>
                    ) : (
                      loans
                        .filter((l) => l.status === 'pending')
                        .map((loan) => {
                          const borrower = borrowerMap[loan.borrowerId];
                          const credit = getCreditBand(borrower?.creditScore || 720);
                          return (
                            <div
                              key={loan.id}
                              style={{
                                padding: 14,
                                borderRadius: 14,
                                background: '#FFFBEB',
                                border: '1px solid #FDE68A',
                              }}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                                <div>
                                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0F172A' }}>
                                    {loan.title}
                                  </div>
                                  <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: 2 }}>
                                    {borrower?.name} · {loan.termMonths} mo @ {loan.apr}% APR
                                  </div>
                                </div>
                                <strong className="mono" style={{ fontSize: '0.98rem', color: '#0F172A' }}>
                                  {formatCurrency(loan.principal)}
                                </strong>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, gap: 8, flexWrap: 'wrap' }}>
                                <span className="status-pill" style={{ background: credit.bg, color: credit.color }}>
                                  Score {borrower?.creditScore}
                                </span>
                                <div style={{ display: 'flex', gap: 6 }}>
                                  <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    onClick={() => setSelectedLoanId(loan.id)}
                                  >
                                    Inspect
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-emerald btn-sm"
                                    onClick={() => handleApproveLoan(loan.id)}
                                  >
                                    Approve
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ================= LOANS TAB ================= */}
          {activeTab === 'loans' && (
            <div className="card">
              <div className="filter-bar">
                <div className="filter-tabs">
                  {[
                    { id: 'all', label: 'All Loans', count: loans.length },
                    { id: 'active', label: 'Active', count: loans.filter((l) => l.status === 'active').length },
                    { id: 'pending', label: 'Pending', count: loans.filter((l) => l.status === 'pending').length },
                    { id: 'past_due', label: 'Past Due', count: loans.filter((l) => l.status === 'past_due').length },
                    { id: 'paid_off', label: 'Paid Off', count: loans.filter((l) => l.status === 'paid_off').length },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`filter-tab ${loanStatusFilter === t.id ? 'active' : ''}`}
                      onClick={() => setLoanStatusFilter(t.id)}
                    >
                      {t.label}
                      <span className="filter-count">{t.count}</span>
                    </button>
                  ))}
                </div>

                <div className="filter-controls">
                  <select
                    aria-label="Filter by loan category"
                    className="form-select"
                    style={{ width: 'auto', padding: '8px 12px', fontSize: '0.82rem' }}
                    value={loanTypeFilter}
                    onChange={(e) => setLoanTypeFilter(e.target.value)}
                  >
                    <option value="all">All Categories</option>
                    {Object.values(LOAN_TYPES).map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="search"
                    className="form-input"
                    style={{ width: 210, padding: '8px 12px', fontSize: '0.84rem' }}
                    placeholder="Filter loans..."
                    value={loanSearch}
                    onChange={(e) => setLoanSearch(e.target.value)}
                  />
                </div>
              </div>

              {/* Desktop Table */}
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Loan & Borrower</th>
                      <th>Category</th>
                      <th>Principal</th>
                      <th>Remaining</th>
                      <th>APR / Term</th>
                      <th>Repaid</th>
                      <th>Status</th>
                      <th>Next Due</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLoans.map((loan) => {
                      const borrower = borrowerMap[loan.borrowerId];
                      const typeMeta = LOAN_TYPES[loan.type] || LOAN_TYPES.personal;
                      const statusMeta = getStatusMeta(loan.status);
                      const pct =
                        loan.principal > 0
                          ? Math.round(((loan.principal - loan.remainingBalance) / loan.principal) * 100)
                          : 100;

                      return (
                        <tr
                          key={loan.id}
                          className="clickable"
                          onClick={() => setSelectedLoanId(loan.id)}
                        >
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                              <div
                                className="avatar-circle"
                                style={{ background: borrower?.avatarBg || '#2563EB' }}
                              >
                                {borrower?.name
                                  .split(' ')
                                  .map((n) => n[0])
                                  .join('')
                                  .slice(0, 2)}
                              </div>
                              <div>
                                <div style={{ fontWeight: 700, color: '#0F172A' }}>{loan.title}</div>
                                <div style={{ fontSize: '0.76rem', color: '#64748B', marginTop: 1 }}>
                                  {borrower?.name} · <span className="mono">{loan.id}</span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span
                              className="type-pill"
                              style={{ background: typeMeta.bg, color: typeMeta.text }}
                            >
                              {typeMeta.shortLabel}
                            </span>
                          </td>
                          <td className="mono" style={{ fontWeight: 600 }}>
                            {formatCurrency(loan.principal)}
                          </td>
                          <td className="mono" style={{ fontWeight: 700, color: '#0F172A' }}>
                            {formatCurrency(loan.remainingBalance)}
                          </td>
                          <td className="tabular" style={{ fontSize: '0.82rem', color: '#475569' }}>
                            <strong>{loan.apr.toFixed(2)}%</strong> · {loan.termMonths}m
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div className="progress-track">
                                <div
                                  className="progress-fill"
                                  style={{
                                    width: `${pct}%`,
                                    background: loan.status === 'past_due' ? '#F43F5E' : '#10B981',
                                  }}
                                />
                              </div>
                              <span className="mono" style={{ fontSize: '0.76rem', fontWeight: 600 }}>
                                {pct}%
                              </span>
                            </div>
                          </td>
                          <td>
                            <span
                              className="status-pill"
                              style={{ background: statusMeta.bg, color: statusMeta.color }}
                            >
                              <span className="status-dot" style={{ background: statusMeta.dot }} />
                              {statusMeta.label}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.82rem', color: '#475569' }}>
                            {loan.status === 'paid_off' ? 'Completed' : formatDate(loan.nextDueDate)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Loan Card Stack */}
              <div className="mobile-loan-list">
                {filteredLoans.map((loan) => {
                  const borrower = borrowerMap[loan.borrowerId];
                  const statusMeta = getStatusMeta(loan.status);
                  const typeMeta = LOAN_TYPES[loan.type] || LOAN_TYPES.personal;
                  const pct =
                    loan.principal > 0
                      ? Math.round(((loan.principal - loan.remainingBalance) / loan.principal) * 100)
                      : 100;

                  return (
                    <div
                      key={loan.id}
                      className="mobile-loan-card"
                      onClick={() => setSelectedLoanId(loan.id)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <span className="type-pill" style={{ background: typeMeta.bg, color: typeMeta.text }}>
                          {typeMeta.shortLabel}
                        </span>
                        <span className="status-pill" style={{ background: statusMeta.bg, color: statusMeta.color }}>
                          <span className="status-dot" style={{ background: statusMeta.dot }} />
                          {statusMeta.label}
                        </span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.96rem', color: '#0F172A' }}>{loan.title}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: 2 }}>
                        {borrower?.name} · {loan.id}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: '0.86rem' }}>
                        <div>
                          <div style={{ fontSize: '0.7rem', color: '#64748B' }}>Remaining</div>
                          <strong className="mono">{formatCurrency(loan.remainingBalance)}</strong>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '0.7rem', color: '#64748B' }}>APR / Paid</div>
                          <strong className="mono">{loan.apr}% · {pct}%</strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredLoans.length === 0 && (
                <div style={{ textAlign: 'center', padding: '36px 16px', color: '#64748B' }}>
                  No loans match your current filter. Try resetting filters or originating a new loan.
                </div>
              )}
            </div>
          )}

          {/* ================= BORROWERS TAB ================= */}
          {activeTab === 'borrowers' && (
            <>
              <div className="filter-bar">
                <input
                  type="search"
                  className="form-input"
                  style={{ maxWidth: 320 }}
                  placeholder="Search borrowers by name, company, or city..."
                  value={borrowerSearch}
                  onChange={(e) => setBorrowerSearch(e.target.value)}
                />
                <button
                  id="add-borrower-btn"
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setShowAddBorrowerModal(true)}
                >
                  <UserPlus size={16} /> Add Borrower
                </button>
              </div>

              <div className="borrowers-grid">
                {filteredBorrowers.map((b) => {
                  const bLoans = loans.filter((l) => l.borrowerId === b.id);
                  const totalBorrowed = bLoans.reduce((s, l) => s + l.principal, 0);
                  const credit = getCreditBand(b.creditScore);

                  return (
                    <div key={b.id} className="borrower-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div className="avatar-circle" style={{ background: b.avatarBg, width: 42, height: 42 }}>
                            {b.name
                              .split(' ')
                              .map((n) => n[0])
                              .join('')
                              .slice(0, 2)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 800, fontSize: '0.96rem', color: '#0F172A' }}>{b.name}</div>
                            <div style={{ fontSize: '0.78rem', color: '#64748B' }}>{b.company}</div>
                          </div>
                        </div>
                        <span className="status-pill" style={{ background: credit.bg, color: credit.color }}>
                          {b.creditScore}
                        </span>
                      </div>

                      <div className="borrower-stats">
                        <div>
                          <div className="borrower-stat-label">Borrowed</div>
                          <div className="borrower-stat-val mono">{formatCurrency(totalBorrowed, true)}</div>
                        </div>
                        <div>
                          <div className="borrower-stat-label">DTI Ratio</div>
                          <div className="borrower-stat-val mono">{b.dti}%</div>
                        </div>
                        <div>
                          <div className="borrower-stat-label">Streak</div>
                          <div className="borrower-stat-val" style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#D97706' }}>
                            <Flame size={14} /> {b.onTimeStreak}m
                          </div>
                        </div>
                      </div>

                      <div style={{ fontSize: '0.78rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <div>{b.email}</div>
                        <div style={{ color: '#64748B' }}>{b.location} · Income {formatCurrency(b.annualIncome)}/yr</div>
                      </div>

                      <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                        {bLoans[0] ? (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ flex: 1 }}
                            onClick={() => setSelectedLoanId(bLoans[0].id)}
                          >
                            View {bLoans.length} Loan{bLoans.length > 1 ? 's' : ''}
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            style={{ flex: 1 }}
                            onClick={() => {
                              setNewLoanDraft(null);
                              setShowNewLoanModal(true);
                            }}
                          >
                            Originate First Loan
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ================= PAYMENTS TAB ================= */}
          {activeTab === 'payments' && (
            <div className="card">
              <div className="filter-bar">
                <div className="segmented">
                  <button
                    type="button"
                    className={paymentTab === 'upcoming' ? 'active' : ''}
                    onClick={() => setPaymentTab('upcoming')}
                  >
                    Upcoming & Due ({upcomingLoans.length})
                  </button>
                  <button
                    type="button"
                    className={paymentTab === 'history' ? 'active' : ''}
                    onClick={() => setPaymentTab('history')}
                  >
                    Completed Receipts ({payments.length})
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleExportPaymentsCSV}
                >
                  <Download size={15} /> Export Ledger CSV
                </button>
              </div>

              {paymentTab === 'upcoming' ? (
                <div className="due-list">
                  {upcomingLoans.map((loan) => {
                    const borrower = borrowerMap[loan.borrowerId];
                    const emi = Math.min(
                      calculateEMI(loan.principal, loan.apr, loan.termMonths),
                      loan.remainingBalance
                    );
                    const isPastDue = loan.status === 'past_due';

                    return (
                      <div key={loan.id} className="due-row">
                        <div className="due-row-left" style={{ cursor: 'pointer' }} onClick={() => setSelectedLoanId(loan.id)}>
                          <div
                            className="kpi-icon"
                            style={{
                              background: isPastDue ? '#FFF1F2' : '#EFF6FF',
                              color: isPastDue ? '#E11D48' : '#2563EB',
                            }}
                          >
                            {isPastDue ? <AlertCircle size={20} /> : <CalendarClock size={20} />}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                              {borrower?.name} · <span style={{ color: '#475569', fontWeight: 500 }}>{loan.title}</span>
                            </div>
                            <div style={{ fontSize: '0.78rem', color: isPastDue ? '#E11D48' : '#64748B', marginTop: 2 }}>
                              <span className="mono">{loan.id}</span> · {isPastDue ? 'Overdue since' : 'Due'}{' '}
                              <strong>{formatDate(loan.nextDueDate)}</strong> · Balance {formatCurrency(loan.remainingBalance)}
                            </div>
                          </div>
                        </div>
                        <div className="due-row-right">
                          <div style={{ textAlign: 'right' }}>
                            <div className="mono" style={{ fontWeight: 800, fontSize: '0.96rem' }}>
                              {formatCurrency(emi)}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: '#64748B' }}>
                              {loan.autoPay ? 'ACH Auto-Pay' : 'Manual'}
                            </div>
                          </div>
                          {isPastDue && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleSendReminder(loan, borrower)}
                            >
                              Remind
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-emerald btn-sm"
                            onClick={() => setPaymentModalLoan(loan)}
                          >
                            Collect
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="due-list">
                  {payments.map((txn) => {
                    const borrower = borrowerMap[txn.borrowerId];
                    return (
                      <div key={txn.id} className="due-row">
                        <div className="due-row-left">
                          <div className="kpi-icon" style={{ background: '#ECFDF5', color: '#059669' }}>
                            <CheckCircle2 size={20} />
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                              {borrower?.name || txn.borrowerId} · <span className="mono" style={{ fontSize: '0.82rem', color: '#475569' }}>{txn.loanId}</span>
                            </div>
                            <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: 2 }}>
                              <span className="mono">{txn.id}</span> · {formatDate(txn.date)} · {txn.method}
                            </div>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div className="mono" style={{ fontWeight: 800, color: '#059669', fontSize: '0.96rem' }}>
                            +{formatCurrency(txn.amount)}
                          </div>
                          <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                            Principal {formatCurrency(txn.principalPart)} · Interest {formatCurrency(txn.interestPart)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ================= SIMULATOR TAB ================= */}
          {activeTab === 'simulator' && (
            <SimulatorView
              onCreateFromSim={(draft) => {
                setNewLoanDraft(draft);
                setShowNewLoanModal(true);
              }}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              className={`mobile-nav-btn ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Loan Detail Slide-Over Drawer */}
      {selectedLoan && (
        <LoanDetailDrawer
          loan={selectedLoan}
          borrower={borrowerMap[selectedLoan.borrowerId]}
          payments={payments}
          onClose={() => setSelectedLoanId(null)}
          onOpenPayment={(l) => setPaymentModalLoan(l)}
          onApprove={handleApproveLoan}
          onDecline={handleDeclineLoan}
          onSendReminder={handleSendReminder}
          onToggleAutoPay={handleToggleAutoPay}
        />
      )}

      {/* Notification Center Drawer */}
      {showNotifDrawer && (
        <div className="backdrop" onClick={() => setShowNotifDrawer(false)}>
          <div className="drawer" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <h2 style={{ fontSize: '1.12rem', fontWeight: 800 }}>Notifications</h2>
                <p style={{ fontSize: '0.78rem', color: '#64748B', marginTop: 2 }}>
                  Real-time alerts from your demo portfolio
                </p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setShowNotifDrawer(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="drawer-body">
              <div className="due-list">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    style={{
                      padding: 14,
                      borderRadius: 14,
                      background:
                        n.type === 'warning'
                          ? '#FFFBEB'
                          : n.type === 'success'
                          ? '#ECFDF5'
                          : '#F8FAFC',
                      border: '1px solid #E2E8F0',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <strong style={{ fontSize: '0.86rem', color: '#0F172A' }}>{n.title}</strong>
                      <span style={{ fontSize: '0.72rem', color: '#64748B' }}>{n.time}</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: '#475569', lineHeight: 1.45 }}>{n.message}</p>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #EEF2F6' }}>
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#64748B', marginBottom: 8 }}>
                  Switch Active Demo Persona
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {DEMO_PERSONAS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`persona-btn ${user.email === p.email ? 'selected' : ''}`}
                      onClick={() => {
                        setUser(p);
                        setShowNotifDrawer(false);
                        pushToast(`Switched to ${p.name}`, 'info');
                      }}
                    >
                      <div className="persona-avatar" style={{ background: p.avatarBg, width: 32, height: 32 }}>
                        {p.initials}
                      </div>
                      <div>
                        <div className="persona-name" style={{ fontSize: '0.84rem' }}>{p.name}</div>
                        <div className="persona-role">{p.role}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {showNewLoanModal && (
        <NewLoanModal
          borrowers={borrowers}
          initialDraft={newLoanDraft}
          onClose={() => {
            setShowNewLoanModal(false);
            setNewLoanDraft(null);
          }}
          onCreateLoan={handleCreateLoan}
        />
      )}

      {paymentModalLoan && (
        <RecordPaymentModal
          loan={paymentModalLoan}
          borrower={borrowerMap[paymentModalLoan.borrowerId]}
          onClose={() => setPaymentModalLoan(null)}
          onConfirm={handleConfirmPayment}
        />
      )}

      {showAddBorrowerModal && (
        <AddBorrowerModal
          onClose={() => setShowAddBorrowerModal(false)}
          onAddBorrower={handleAddBorrower}
        />
      )}

      {showSearchModal && (
        <QuickSearchModal
          loans={loans}
          borrowers={borrowers}
          onClose={() => setShowSearchModal(false)}
          onSelectLoan={(loan) => setSelectedLoanId(loan.id)}
          onGoToTab={(tab) => setActiveTab(tab)}
        />
      )}

      {/* Toast Stack */}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.tone}`}>
            <CheckCircle2 size={17} color={t.tone === 'warning' ? '#F59E0B' : '#10B981'} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
