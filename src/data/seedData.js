export const LOAN_TYPES = {
  business: {
    id: 'business',
    label: 'Business Capital',
    shortLabel: 'Business',
    color: '#F59E0B',
    bg: '#FEF3C7',
    text: '#B45309',
    defaultApr: 9.2,
    description: 'Working capital, equipment & expansion lines',
  },
  home: {
    id: 'home',
    label: 'Home Equity',
    shortLabel: 'Home',
    color: '#0EA5E9',
    bg: '#E0F2FE',
    text: '#0369A1',
    defaultApr: 6.4,
    description: 'Renovation, refinance & residential equity',
  },
  auto: {
    id: 'auto',
    label: 'Auto Finance',
    shortLabel: 'Auto',
    color: '#2563EB',
    bg: '#DBEAFE',
    text: '#1D4ED8',
    defaultApr: 7.1,
    description: 'EV, commercial fleet & passenger vehicles',
  },
  personal: {
    id: 'personal',
    label: 'Personal Flex',
    shortLabel: 'Personal',
    color: '#10B981',
    bg: '#D1FAE5',
    text: '#047857',
    defaultApr: 10.5,
    description: 'Debt consolidation & milestone financing',
  },
  education: {
    id: 'education',
    label: 'Education Plus',
    shortLabel: 'Education',
    color: '#14B8A6',
    bg: '#CCFBF1',
    text: '#0F766E',
    defaultApr: 5.8,
    description: 'Graduate tuition & career upskilling',
  },
};

export const DEMO_PERSONAS = [
  {
    id: 'officer',
    name: 'Maya Chen',
    role: 'Senior Loan Officer',
    email: 'maya.chen@lendpulse.demo',
    initials: 'MC',
    avatarBg: '#2563EB',
    tagline: 'Full portfolio origination & underwriting view',
    defaultTab: 'overview',
  },
  {
    id: 'collections',
    name: 'Devon Brooks',
    role: 'Collections & Risk Lead',
    email: 'devon.brooks@lendpulse.demo',
    initials: 'DB',
    avatarBg: '#F97316',
    tagline: 'Repayment health, reminders & past-due recovery',
    defaultTab: 'payments',
  },
  {
    id: 'advisor',
    name: 'Priya Nair',
    role: 'Client Success Advisor',
    email: 'priya.nair@lendpulse.demo',
    initials: 'PN',
    avatarBg: '#10B981',
    tagline: 'Borrower profiles, payoff planning & simulator',
    defaultTab: 'simulator',
  },
];

export const INITIAL_BORROWERS = [
  {
    id: 'BRW-101',
    name: 'Elena Rostova',
    company: 'Solstice Roasters LLC',
    email: 'elena@solsticeroasters.co',
    phone: '(415) 891-2340',
    location: 'San Francisco, CA',
    creditScore: 788,
    annualIncome: 192000,
    dti: 22,
    onTimeStreak: 18,
    avatarBg: '#2563EB',
    joinedDate: '2025-04-12',
  },
  {
    id: 'BRW-102',
    name: 'Marcus Vance',
    company: 'Vance Architectural Studio',
    email: 'marcus@vancearch.com',
    phone: '(206) 442-8190',
    location: 'Seattle, WA',
    creditScore: 752,
    annualIncome: 164000,
    dti: 28,
    onTimeStreak: 14,
    avatarBg: '#0EA5E9',
    joinedDate: '2025-06-03',
  },
  {
    id: 'BRW-103',
    name: 'Sofia Delgado',
    company: 'Delgado Pediatric Clinic',
    email: 's.delgado@delgadoclinic.org',
    phone: '(512) 773-9021',
    location: 'Austin, TX',
    creditScore: 812,
    annualIncome: 245000,
    dti: 19,
    onTimeStreak: 24,
    avatarBg: '#10B981',
    joinedDate: '2024-11-18',
  },
  {
    id: 'BRW-104',
    name: 'Liam O’Connor',
    company: 'Harbor Logistics Co.',
    email: 'liam@harborlogistics.io',
    phone: '(617) 308-4512',
    location: 'Boston, MA',
    creditScore: 668,
    annualIncome: 118000,
    dti: 39,
    onTimeStreak: 4,
    avatarBg: '#F97316',
    joinedDate: '2025-09-25',
  },
  {
    id: 'BRW-105',
    name: 'Amara Okafor',
    company: 'Lumina Design Labs',
    email: 'amara@luminadesign.co',
    phone: '(312) 609-1784',
    location: 'Chicago, IL',
    creditScore: 769,
    annualIncome: 148000,
    dti: 24,
    onTimeStreak: 12,
    avatarBg: '#14B8A6',
    joinedDate: '2025-08-14',
  },
  {
    id: 'BRW-106',
    name: 'Noah Takahashi',
    company: 'Koto Mobility Inc.',
    email: 'noah@kotomobility.com',
    phone: '(303) 519-6630',
    location: 'Denver, CO',
    creditScore: 734,
    annualIncome: 132000,
    dti: 31,
    onTimeStreak: 9,
    avatarBg: '#F59E0B',
    joinedDate: '2025-10-08',
  },
  {
    id: 'BRW-107',
    name: 'Chloe Bennett',
    company: 'Freelance Product Lead',
    email: 'chloe.bennett@hey.com',
    phone: '(646) 912-3385',
    location: 'New York, NY',
    creditScore: 695,
    annualIncome: 109000,
    dti: 35,
    onTimeStreak: 6,
    avatarBg: '#F43F5E',
    joinedDate: '2026-01-19',
  },
  {
    id: 'BRW-108',
    name: 'Mateo Silva',
    company: 'Verde Solar Contracting',
    email: 'mateo@verdesolar.net',
    phone: '(480) 745-2918',
    location: 'Phoenix, AZ',
    creditScore: 796,
    annualIncome: 210000,
    dti: 21,
    onTimeStreak: 20,
    avatarBg: '#0284C7',
    joinedDate: '2025-02-11',
  },
];

export function calculateEMI(principal, annualRate, termMonths) {
  const P = Number(principal) || 0;
  const n = Math.max(1, Number(termMonths) || 1);
  const r = (Number(annualRate) || 0) / 100 / 12;
  if (P <= 0) return 0;
  if (r === 0) return P / n;
  const factor = Math.pow(1 + r, n);
  return (P * r * factor) / (factor - 1);
}

export function generateAmortizationSchedule(principal, annualRate, termMonths, extraMonthly = 0, paidCount = 0, startDateStr = '2026-01-15') {
  const schedule = [];
  const baseEmi = calculateEMI(principal, annualRate, termMonths);
  const r = (Number(annualRate) || 0) / 100 / 12;
  let balance = Number(principal) || 0;
  let totalInterest = 0;
  let totalPaid = 0;
  const start = new Date(startDateStr + 'T12:00:00');

  let month = 0;
  const maxMonths = Math.max(termMonths, 1) + 12;

  while (balance > 0.01 && month < maxMonths) {
    month += 1;
    const interest = balance * r;
    const scheduledPayment = baseEmi + (Number(extraMonthly) || 0);
    let principalPart = scheduledPayment - interest;
    let payment = scheduledPayment;

    if (principalPart >= balance) {
      principalPart = balance;
      payment = principalPart + interest;
      balance = 0;
    } else {
      balance = Math.max(0, balance - principalPart);
    }

    totalInterest += interest;
    totalPaid += payment;

    const dueDate = new Date(start);
    dueDate.setMonth(dueDate.getMonth() + month);

    schedule.push({
      month,
      date: dueDate.toISOString().slice(0, 10),
      payment: Math.round(payment * 100) / 100,
      principal: Math.round(principalPart * 100) / 100,
      interest: Math.round(interest * 100) / 100,
      balance: Math.round(balance * 100) / 100,
      status: month <= paidCount ? 'paid' : month === paidCount + 1 ? 'next' : 'upcoming',
    });
  }

  return {
    baseEmi: Math.round(baseEmi * 100) / 100,
    totalInterest: Math.round(totalInterest * 100) / 100,
    totalPayment: Math.round(totalPaid * 100) / 100,
    actualMonths: schedule.length,
    schedule,
  };
}

export const INITIAL_LOANS = [
  {
    id: 'LN-2026-0841',
    borrowerId: 'BRW-101',
    title: 'Espresso Roastery Expansion',
    type: 'business',
    principal: 85000,
    remainingBalance: 54280,
    apr: 8.6,
    termMonths: 36,
    paidInstallments: 14,
    status: 'active',
    originationDate: '2025-10-15',
    nextDueDate: '2026-12-22',
    autoPay: true,
    collateral: 'Roasting Machinery & Inventory',
    notes: 'Strong Q4 retail revenue growth. Enrolled in ACH Auto-Pay.',
  },
  {
    id: 'LN-2026-0835',
    borrowerId: 'BRW-102',
    title: 'Architectural Studio Remodel',
    type: 'home',
    principal: 145000,
    remainingBalance: 121640,
    apr: 6.25,
    termMonths: 60,
    paidInstallments: 11,
    status: 'active',
    originationDate: '2026-01-10',
    nextDueDate: '2026-12-19',
    autoPay: true,
    collateral: 'Primary Residence Equity',
    notes: 'Verified appraisal completed. Consistent early payments.',
  },
  {
    id: 'LN-2026-0829',
    borrowerId: 'BRW-103',
    title: 'Clinic Diagnostic Equipment',
    type: 'business',
    principal: 120000,
    remainingBalance: 48920,
    apr: 7.9,
    termMonths: 36,
    paidInstallments: 22,
    status: 'active',
    originationDate: '2025-02-18',
    nextDueDate: '2026-12-20',
    autoPay: true,
    collateral: 'Medical Imaging Hardware',
    notes: 'Top-tier credit profile. Eligible for rate-reduction loyalty reward.',
  },
  {
    id: 'LN-2026-0814',
    borrowerId: 'BRW-104',
    title: 'Commercial Delivery Van Fleet',
    type: 'auto',
    principal: 64000,
    remainingBalance: 49310,
    apr: 9.8,
    termMonths: 48,
    paidInstallments: 12,
    status: 'past_due',
    originationDate: '2025-11-28',
    nextDueDate: '2026-12-08',
    autoPay: false,
    collateral: '2x Electric Cargo Vans',
    notes: '9 days past due. Automated courtesy reminder sent Dec 10.',
  },
  {
    id: 'LN-2026-0847',
    borrowerId: 'BRW-105',
    title: 'UX Leadership Executive MBA',
    type: 'education',
    principal: 42000,
    remainingBalance: 42000,
    apr: 5.75,
    termMonths: 48,
    paidInstallments: 0,
    status: 'pending',
    originationDate: '2026-12-14',
    nextDueDate: '2027-01-15',
    autoPay: true,
    collateral: 'Unsecured — Income Verified',
    notes: 'Income & enrollment verified. Ready for officer sign-off.',
  },
  {
    id: 'LN-2026-0822',
    borrowerId: 'BRW-106',
    title: 'EV Commuter Sedan Loan',
    type: 'auto',
    principal: 38500,
    remainingBalance: 24190,
    apr: 6.8,
    termMonths: 36,
    paidInstallments: 15,
    status: 'active',
    originationDate: '2025-09-05',
    nextDueDate: '2026-12-24',
    autoPay: true,
    collateral: '2026 Rivian R2 Title',
    notes: 'Zero late payments. Extra principal paid in October.',
  },
  {
    id: 'LN-2026-0819',
    borrowerId: 'BRW-107',
    title: 'High-APR Card Consolidation',
    type: 'personal',
    principal: 24000,
    remainingBalance: 18450,
    apr: 11.2,
    termMonths: 24,
    paidInstallments: 6,
    status: 'past_due',
    originationDate: '2026-05-12',
    nextDueDate: '2026-12-12',
    autoPay: false,
    collateral: 'Unsecured Personal Note',
    notes: '5 days past due. Borrower requested 5-day grace window.',
  },
  {
    id: 'LN-2026-0802',
    borrowerId: 'BRW-108',
    title: 'Solar Warehouse Working Line',
    type: 'business',
    principal: 55000,
    remainingBalance: 0,
    apr: 8.1,
    termMonths: 18,
    paidInstallments: 18,
    status: 'paid_off',
    originationDate: '2025-05-01',
    nextDueDate: '2026-11-01',
    autoPay: true,
    collateral: 'Solar Panel Inventory',
    notes: 'Paid off 1 month ahead of schedule. Lien release issued.',
  },
  {
    id: 'LN-2026-0849',
    borrowerId: 'BRW-108',
    title: 'Phoenix Battery Storage Line',
    type: 'home',
    principal: 72000,
    remainingBalance: 72000,
    apr: 6.5,
    termMonths: 48,
    paidInstallments: 0,
    status: 'pending',
    originationDate: '2026-12-15',
    nextDueDate: '2027-01-20',
    autoPay: true,
    collateral: 'Commercial Property Equity',
    notes: 'Returning repeat borrower with spotless payoff history.',
  },
  {
    id: 'LN-2026-0831',
    borrowerId: 'BRW-105',
    title: 'Design Studio Equipment Flex',
    type: 'personal',
    principal: 18500,
    remainingBalance: 9840,
    apr: 9.4,
    termMonths: 24,
    paidInstallments: 12,
    status: 'active',
    originationDate: '2025-12-01',
    nextDueDate: '2026-12-28',
    autoPay: true,
    collateral: 'Unsecured Personal Note',
    notes: 'Halfway paid off with zero missed installments.',
  },
];

export const INITIAL_PAYMENTS = [
  {
    id: 'TXN-99412',
    loanId: 'LN-2026-0829',
    borrowerId: 'BRW-103',
    date: '2026-12-15',
    amount: 3754.82,
    principalPart: 3412.40,
    interestPart: 342.42,
    method: 'ACH Auto-Pay',
    status: 'completed',
  },
  {
    id: 'TXN-99388',
    loanId: 'LN-2026-0841',
    borrowerId: 'BRW-101',
    date: '2026-12-11',
    amount: 2687.15,
    principalPart: 2298.15,
    interestPart: 389.00,
    method: 'ACH Auto-Pay',
    status: 'completed',
  },
  {
    id: 'TXN-99364',
    loanId: 'LN-2026-0835',
    borrowerId: 'BRW-102',
    date: '2026-12-09',
    amount: 2820.14,
    principalPart: 2186.59,
    interestPart: 633.55,
    method: 'Wire Transfer',
    status: 'completed',
  },
  {
    id: 'TXN-99329',
    loanId: 'LN-2026-0822',
    borrowerId: 'BRW-106',
    date: '2026-12-05',
    amount: 1185.26,
    principalPart: 1048.18,
    interestPart: 137.08,
    method: 'ACH Auto-Pay',
    status: 'completed',
  },
  {
    id: 'TXN-99291',
    loanId: 'LN-2026-0831',
    borrowerId: 'BRW-105',
    date: '2026-12-01',
    amount: 848.62,
    principalPart: 771.54,
    interestPart: 77.08,
    method: 'Debit Card',
    status: 'completed',
  },
  {
    id: 'TXN-99240',
    loanId: 'LN-2026-0802',
    borrowerId: 'BRW-108',
    date: '2026-11-28',
    amount: 3255.90,
    principalPart: 3234.05,
    interestPart: 21.85,
    method: 'ACH Auto-Pay',
    status: 'completed',
  },
];

export const INITIAL_CASHFLOW = [
  { month: 'Jan', principal: 24200, interest: 4180 },
  { month: 'Feb', principal: 26800, interest: 4520 },
  { month: 'Mar', principal: 29400, interest: 4890 },
  { month: 'Apr', principal: 31100, interest: 5120 },
  { month: 'May', principal: 28900, interest: 4790 },
  { month: 'Jun', principal: 33600, interest: 5410 },
  { month: 'Jul', principal: 35800, interest: 5690 },
  { month: 'Aug', principal: 37200, interest: 5980 },
  { month: 'Sep', principal: 39100, interest: 6210 },
  { month: 'Oct', principal: 42500, interest: 6640 },
  { month: 'Nov', principal: 44800, interest: 6890 },
  { month: 'Dec', principal: 47300, interest: 7240 },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'NTF-1',
    type: 'warning',
    title: '2 loans need payment follow-up',
    message: 'Harbor Logistics Co. ($1,617) and Chloe Bennett ($1,121) are past due.',
    time: '18m ago',
    read: false,
  },
  {
    id: 'NTF-2',
    type: 'info',
    title: 'New application awaiting approval',
    message: 'Mateo Silva submitted a $72,000 Home Equity line (Credit 796).',
    time: '2h ago',
    read: false,
  },
  {
    id: 'NTF-3',
    type: 'success',
    title: 'Auto-Pay collected successfully',
    message: 'Received $3,754.82 from Sofia Delgado for LN-2026-0829.',
    time: 'Yesterday',
    read: true,
  },
];

export function formatCurrency(value, compact = false) {
  const num = Number(value) || 0;
  if (compact && Math.abs(num) >= 1000000) {
    return `$${(num / 1000000).toFixed(2)}M`;
  }
  if (compact && Math.abs(num) >= 100000) {
    return `$${(num / 1000).toFixed(1)}k`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T12:00:00');
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getCreditBand(score) {
  if (score >= 780) return { label: 'Exceptional', color: '#059669', bg: '#D1FAE5' };
  if (score >= 720) return { label: 'Very Good', color: '#0284C7', bg: '#E0F2FE' };
  if (score >= 670) return { label: 'Good', color: '#D97706', bg: '#FEF3C7' };
  return { label: 'Fair', color: '#E11D48', bg: '#FFE4E6' };
}

export function getStatusMeta(status) {
  switch (status) {
    case 'active':
      return { label: 'Active', color: '#059669', bg: '#ECFDF5', dot: '#10B981' };
    case 'pending':
      return { label: 'Pending Review', color: '#D97706', bg: '#FFFBEB', dot: '#F59E0B' };
    case 'past_due':
      return { label: 'Past Due', color: '#E11D48', bg: '#FFF1F2', dot: '#F43F5E' };
    case 'paid_off':
      return { label: 'Paid Off', color: '#1D4ED8', bg: '#EFF6FF', dot: '#3B82F6' };
    default:
      return { label: status, color: '#475569', bg: '#F1F5F9', dot: '#64748B' };
  }
}

export function downloadCSV(filename, rows) {
  const csvContent = rows
    .map((row) =>
      row
        .map((cell) => {
          const str = String(cell ?? '');
          return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
        })
        .join(',')
    )
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
