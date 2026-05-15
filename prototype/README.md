# India Factoring — Workflow Hub Prototype

A clickable, browser-only prototype of the customer-onboarding & credit-approval workflow proposed for India Factoring & Finance Solutions Pvt. Ltd.

## Run it

Just open `index.html` in any modern browser (Chrome, Edge, Firefox). No build step, no server, no dependencies. State persists in `localStorage`; click **Reset demo** in the header to wipe.

## Guided walkthrough (≈ 5 minutes)

1. **Sign in as Relationship Manager** on the landing page.
2. Open **IF-2026-001** (Acme Textiles). Upload all 10 documents (each button just flips state). Click **Submit to processing team →**.
3. **Switch role to Processing Team** via the dropdown in the top-right.
4. Open the same case from the processing queue. **Verify** each doc, **Flag** one (e.g. Signature missing on Board Resolution). Click **Raise deviation** → fill the form (default 60-day expiry) and submit. Back on the queue, click **Send for approval →**.
5. **Switch role to Management.** You'll see an actionable email card — pick **Approve**, **Request more details**, or **Reject**.
6. **Switch role to Credit Officer.** Set the final approved limit and advance ratio, hit **Finalise & go live**. The case-complete screen appears with the full audit trail.
7. **Approval Matrix** page — try the live router (e.g. ₹3 Cr with 1 deviation → MD).
8. **Audit Log** — every action across every case, append-only.

## What this prototype demonstrates

- End-to-end automation of an email-driven approval process
- Role-based UI (RM / Processing / Credit / Management)
- Auto-generated document checklists by product (Domestic vs Export Factoring)
- Configurable approval matrix with auto-routing + escalation
- Email-based manager approvals (Outlook actionable-card pattern)
- Immutable audit trail for RBI compliance
- Deviation tracking with expiry dates

## What it is **not**

- Not connected to real M365 / SharePoint / Power Automate
- No real authentication (the role tiles simulate Entra ID SSO)
- File uploads are mocked
- Document checklist and approval-matrix thresholds use placeholders — to be confirmed with India Factoring

See `../docs/Solution-Overview.md` for the proposed production architecture.

## File map

| File | Purpose |
|---|---|
| `index.html` | Login / role picker |
| `rm-dashboard.html` | RM home, list of cases |
| `new-case.html` | Start new onboarding |
| `case-detail.html` | Per-case view (docs, stepper, activity) |
| `processing-queue.html` | Processing-team inbox |
| `deviation.html` | Raise a deviation |
| `manager-inbox.html` | Management approvals (email-style cards) |
| `credit-view.html` | Final credit-officer review |
| `case-complete.html` | Credit-live confirmation |
| `matrix.html` | Approval matrix + live router |
| `audit-log.html` | Global audit log |
| `assets/styles.css` | Fluent/SharePoint-inspired styling |
| `assets/app.js` | Shell, header, helpers |
| `assets/data.js` | Seed data, checklist templates, matrix logic |
