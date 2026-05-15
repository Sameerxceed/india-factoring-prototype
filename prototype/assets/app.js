// Shared shell + helpers for every page.
// Requires data.js to be loaded first.

const state = loadState();

function currentRole() { return state.currentRole; }
function setRole(role) {
  state.currentRole = role;
  state.currentUser = ROLES[role].user;
  saveState(state);
}

function requireRole(allowed) {
  if (!state.currentRole) { window.location.href = 'index.html'; return false; }
  if (allowed && !allowed.includes(state.currentRole)) {
    // Allow viewing but show a soft warning banner
    return 'foreign';
  }
  return true;
}

function renderHeader(activePage) {
  if (!state.currentRole) return ''; // login page renders its own
  const role = state.currentRole;
  const u = ROLES[role];
  const initials = u.user.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();
  const nav = [
    { key: 'home',       label: 'Home',             href: u.home },
    { key: 'cases',      label: 'Cases',            href: 'rm-dashboard.html' },
    { key: 'processing', label: 'Processing Queue', href: 'processing-queue.html' },
    { key: 'inbox',      label: 'Approvals Inbox',  href: 'manager-inbox.html' },
    { key: 'credit',     label: 'Credit Review',    href: 'credit-view.html' },
    { key: 'matrix',     label: 'Approval Matrix',  href: 'matrix.html' },
    { key: 'audit',      label: 'Audit Log',        href: 'audit-log.html' },
  ];
  const roleOptions = Object.entries(ROLES).map(([k,v]) =>
    `<option value="${k}" ${k===role?'selected':''}>${v.label}</option>`).join('');
  return `
  <div class="if-header">
    <div class="brand"><div class="mark">IF</div><div>India Factoring &nbsp;·&nbsp; Workflow Hub</div></div>
    <div class="nav">
      ${nav.map(n => `<a href="${n.href}" class="${activePage===n.key?'active':''}">${n.label}</a>`).join('')}
    </div>
    <div class="user">
      <span>${u.user}</span>
      <span class="role-tag">${u.label}</span>
      <select onchange="switchRole(this.value)">${roleOptions}</select>
      <div class="avatar">${initials}</div>
      <a href="#" class="reset" onclick="resetDemo(event)">Reset demo</a>
    </div>
  </div>`;
}

function switchRole(newRole) {
  setRole(newRole);
  window.location.href = ROLES[newRole].home;
}

function resetDemo(e) {
  e.preventDefault();
  if (confirm('Reset all prototype data and log out?')) {
    resetState();
    window.location.href = 'index.html';
  }
}

function mountShell(activePage) {
  document.body.insertAdjacentHTML('afterbegin', renderHeader(activePage));
}

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

function getQuery(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function getCase(id) { return state.cases.find(c => c.id === id); }

function stageBadge(stage) {
  const map = {
    RM:         { cls: 'badge-pending',  text: 'Awaiting documents' },
    Processing: { cls: 'badge-uploaded', text: 'In verification' },
    Approval:   { cls: 'badge-onhold',   text: 'Pending approval' },
    Credit:     { cls: 'badge-uploaded', text: 'Credit review' },
    Approved:   { cls: 'badge-approved', text: 'Approved' },
    OnHold:     { cls: 'badge-onhold',   text: 'On hold – more info' },
    Rejected:   { cls: 'badge-rejected', text: 'Rejected' },
  };
  const b = map[stage] || { cls: 'badge-pending', text: stage };
  return `<span class="badge ${b.cls}">${b.text}</span>`;
}

function docBadge(status) {
  const cls = {
    Pending: 'badge-pending', Uploaded: 'badge-uploaded',
    Verified: 'badge-verified', Flagged: 'badge-flagged',
  }[status] || 'badge-pending';
  return `<span class="badge ${cls}">${status}</span>`;
}

function renderStepper(stage) {
  const order = ['RM', 'Processing', 'Approval', 'Credit', 'Approved'];
  const labels = { RM: 'Document Collection', Processing: 'Verification', Approval: 'Approval', Credit: 'Credit Review', Approved: 'Credit Live' };
  const currentIdx = order.indexOf(stage === 'OnHold' ? 'Approval' : stage);
  return `<div class="stepper">${order.map((s, i) => {
    let cls = '';
    if (i < currentIdx) cls = 'done';
    else if (i === currentIdx) cls = 'active';
    return `<div class="step ${cls}">${i+1}. ${labels[s]}</div>`;
  }).join('')}</div>`;
}

function nowStamp() {
  return new Date().toISOString().slice(0,16).replace('T',' ');
}

function advanceCase(c, nextStage, actor, note) {
  c.stage = nextStage;
  c.approvals.push({ ts: nowStamp(), actor, action: note, stage: nextStage });
  logAudit(state, actor, `${c.id}: ${note}`);
  saveState(state);
}
