// Seed data + state management for the India Factoring workflow prototype.
// Persisted to localStorage under `if_state`. Reset via the "Reset demo" link in the header.

const CHECKLIST = {
  Domestic: [
    'KYC – PAN Card',
    'KYC – GST Certificate',
    'Certificate of Incorporation',
    'MOA & AOA',
    'Board Resolution',
    'Audited Financials (last 2 yrs)',
    'Bank Statements (last 6 months)',
    'Debtor List',
    'Sample Invoices',
    'Factoring Agreement (signed)'
  ],
  Export: [
    'KYC – PAN Card',
    'KYC – GST Certificate',
    'Certificate of Incorporation',
    'MOA & AOA',
    'Board Resolution',
    'Audited Financials (last 2 yrs)',
    'Bank Statements (last 6 months)',
    'IEC Code',
    'Export Orders / Contracts',
    'Foreign Buyer KYC',
    'ECGC Cover (if applicable)',
    'Factoring Agreement (signed)'
  ]
};

const APPROVAL_MATRIX = [
  { tier: 1, label: 'Processing Head',         rule: 'Limit ≤ ₹50 lakh AND no deviations',     maxLimit: 5000000,  maxDeviations: 0 },
  { tier: 2, label: 'Credit Head',             rule: 'Limit ≤ ₹2 crore OR ≤ 1 deviation',       maxLimit: 20000000, maxDeviations: 1 },
  { tier: 3, label: 'MD / Management Committee', rule: 'Limit > ₹2 crore OR ≥ 2 deviations',     maxLimit: Infinity, maxDeviations: Infinity },
];

function routeApprover(limit, deviationsCount, hasLongDeviation) {
  let tier = APPROVAL_MATRIX.find(t => limit <= t.maxLimit && deviationsCount <= t.maxDeviations);
  if (!tier) tier = APPROVAL_MATRIX[APPROVAL_MATRIX.length - 1];
  // Escalation: any deviation expiring > 90 days out bumps one tier
  if (hasLongDeviation && tier.tier < 3) {
    tier = APPROVAL_MATRIX[tier.tier]; // next tier (index = current tier number)
  }
  return tier;
}

const SEED_CASES = [
  {
    id: 'IF-2026-001',
    customer: 'Acme Textiles Pvt Ltd',
    product: 'Domestic',
    limit: 4500000,
    rm: 'Priya Sharma',
    createdOn: '2026-05-08',
    stage: 'RM',           // RM | Processing | Approval | Credit | Approved | OnHold
    documents: [],         // filled below
    deviations: [],
    approvals: [],
  },
  {
    id: 'IF-2026-002',
    customer: 'Bharat Auto Components',
    product: 'Domestic',
    limit: 12000000,
    rm: 'Rohit Iyer',
    createdOn: '2026-05-10',
    stage: 'Processing',
    documents: [],
    deviations: [],
    approvals: [],
  },
  {
    id: 'IF-2026-003',
    customer: 'Coastal Exports LLP',
    product: 'Export',
    limit: 35000000,
    rm: 'Priya Sharma',
    createdOn: '2026-05-12',
    stage: 'RM',
    documents: [],
    deviations: [],
    approvals: [],
  },
];

function buildDocs(caseObj, presetStatuses = {}) {
  return CHECKLIST[caseObj.product].map((name, i) => ({
    id: i,
    name,
    status: presetStatuses[name] || 'Pending',  // Pending | Uploaded | Verified | Flagged
    flagReason: null,
    uploadedAt: null,
  }));
}

const STATE_KEY = 'if_state_v1';

function loadState() {
  const raw = localStorage.getItem(STATE_KEY);
  if (raw) {
    try { return JSON.parse(raw); } catch (_) { /* fall through to reseed */ }
  }
  // Seed
  const cases = SEED_CASES.map(c => {
    const copy = { ...c };
    if (c.id === 'IF-2026-002') {
      // Mid-flight case: most docs uploaded, a couple verified
      copy.documents = buildDocs(c, {
        'KYC – PAN Card': 'Verified',
        'KYC – GST Certificate': 'Verified',
        'Certificate of Incorporation': 'Uploaded',
        'MOA & AOA': 'Uploaded',
        'Board Resolution': 'Uploaded',
        'Audited Financials (last 2 yrs)': 'Uploaded',
        'Bank Statements (last 6 months)': 'Uploaded',
        'Debtor List': 'Uploaded',
        'Sample Invoices': 'Pending',
        'Factoring Agreement (signed)': 'Pending',
      });
    } else {
      copy.documents = buildDocs(c);
    }
    return copy;
  });
  const state = {
    currentRole: null,
    currentUser: null,
    cases,
    auditLog: [
      { ts: '2026-05-08 10:14', actor: 'Priya Sharma (RM)', action: 'Created case IF-2026-001 for Acme Textiles Pvt Ltd' },
      { ts: '2026-05-10 09:02', actor: 'Rohit Iyer (RM)',  action: 'Created case IF-2026-002 for Bharat Auto Components' },
      { ts: '2026-05-10 14:20', actor: 'Rohit Iyer (RM)',  action: 'Submitted IF-2026-002 to Processing Team' },
      { ts: '2026-05-12 11:05', actor: 'Priya Sharma (RM)', action: 'Created case IF-2026-003 for Coastal Exports LLP' },
    ],
  };
  saveState(state);
  return state;
}

function saveState(s) {
  localStorage.setItem(STATE_KEY, JSON.stringify(s));
}

function resetState() {
  localStorage.removeItem(STATE_KEY);
}

function logAudit(state, actor, action) {
  const now = new Date();
  const ts = now.toISOString().slice(0,16).replace('T',' ');
  state.auditLog.push({ ts, actor, action });
}

function fmtINR(n) {
  if (n >= 10000000) return '₹' + (n/10000000).toFixed(2).replace(/\.?0+$/,'') + ' Cr';
  if (n >= 100000)   return '₹' + (n/100000).toFixed(2).replace(/\.?0+$/,'') + ' L';
  return '₹' + n.toLocaleString('en-IN');
}

const ROLES = {
  RM:         { label: 'Relationship Manager', user: 'Priya Sharma',  home: 'rm-dashboard.html' },
  Processing: { label: 'Processing Team',      user: 'Anjali Mehta',  home: 'processing-queue.html' },
  Credit:     { label: 'Credit Officer / CA',  user: 'Vikram Rao',    home: 'credit-view.html' },
  Manager:    { label: 'Management',           user: 'S. Krishnan',   home: 'manager-inbox.html' },
};
