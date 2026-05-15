# India Factoring — Workflow Management System
## Solution Overview (v0.1, May 2026)

**Prepared for:** India Factoring & Finance Solutions Pvt. Ltd.
**Prepared by:** Xceed
**Status:** Proposal / discussion document accompanying the clickable prototype

---

## 1. Context

India Factoring currently runs its customer onboarding and credit-line approval process entirely over email. Relationship managers collect documents, the processing team verifies them, deviations are circulated for approval, and the credit officer signs off — every step a separate email thread. The RFP shared with us identifies the resulting cost: lost time, lost emails, inconsistent records, weak audit trails, and difficulty enforcing the approval matrix.

The objective is to replace this with a structured, auditable workflow system that **looks like email** to managers (so adoption is effortless) but behaves like a controlled application underneath.

## 2. Proposed platform

| Layer | Microsoft component | Why |
|---|---|---|
| Data | **SharePoint Online** lists & document libraries | Native to your M365 estate, governed, versioned, free with E3+ |
| Workflow & email | **Power Automate** flows + Approvals connector | Out-of-the-box Outlook actionable cards — "Approve" / "Request info" buttons inside email |
| UI | **Power Apps** canvas app embedded in a SharePoint site | Single experience for RM, Processing, Credit, Management |
| Identity | **Microsoft Entra ID** (Azure AD) groups | RM / Processing / Credit / Management roles, SSO |
| Reporting | **Power BI** | SLA dashboard, deviation trend, throughput |

> The RFP names Power Automate. We are proposing SharePoint as the home because Power Automate alone has no data layer or UI — SharePoint + Power Apps + Power Automate together is the standard, fully-supported Microsoft pattern for this kind of internal workflow application, and it stays entirely inside your existing M365 tenant.

## 3. User roles

| Role | Entra group | Primary responsibilities |
|---|---|---|
| Relationship Manager | `IF-RM` | Create case, collect docs, submit to processing |
| Processing Team | `IF-Processing` | Verify documents, raise / track deviations |
| Credit Officer | `IF-Credit` | Final credit assessment, set advance ratio |
| Management | `IF-Management` | Approve / reject / request info on routed cases |
| Admin | `IF-Admin` | Edit checklist templates and approval matrix |

## 4. The workflow

```
RM creates case  ─►  Auto-generated document checklist (per product)
                           │
                           ▼
RM uploads docs  ─►  Submits to Processing
                           │
                           ▼
Processing verifies docs  ─►  Flags issues  ─►  Raises deviation (with expiry)
                           │
                           ▼
Approval matrix routes case ─►  Manager email (actionable card)
                           │
                ┌──────────┼──────────┐
                ▼          ▼          ▼
            Approve   More info   Reject
                │          │          │
                ▼          ▼          ▼
        Credit officer ─►  Back to    Case closed
        finalises limit   processing  (rejected)
                │
                ▼
        Credit line LIVE ─►  Notifications to RM + customer
```

Every step writes to an immutable audit-log SharePoint list (append-only, no UI delete).

## 5. Document checklists

Stored as a configurable SharePoint list (`ChecklistTemplates`), one row per product line. Today's prototype seeds:

- **Domestic Factoring (10 docs):** KYC – PAN, KYC – GST, Certificate of Incorporation, MOA & AOA, Board Resolution, Audited Financials (2 yrs), Bank Statements (6 mo), Debtor List, Sample Invoices, Factoring Agreement.
- **Export Factoring (12 docs):** all of the above + IEC Code, Export Orders/Contracts, Foreign Buyer KYC, ECGC Cover.

**To confirm with India Factoring:** actual document list per product, plus any conditional documents (e.g. only for partnerships, only for certain industries).

## 6. Approval matrix

Configurable in a SharePoint list (`ApprovalMatrix`). Prototype rules (illustrative — to be replaced with actual policy):

| Tier | Approver | Rule |
|---|---|---|
| 1 | Processing Head | Limit ≤ ₹50 lakh AND no deviations |
| 2 | Credit Head | Limit ≤ ₹2 crore OR ≤ 1 deviation |
| 3 | MD / ManCo | Limit > ₹2 crore OR ≥ 2 deviations |

**Escalation rule:** any deviation expiring &gt; 90 days from raise date bumps the case up one tier.

**SLA rule:** if an approver doesn't respond within X working hours (configurable, e.g. 24h), Power Automate sends a reminder; after 2 reminders the case auto-escalates to the next tier and a note is appended to the audit log.

## 7. Email-based approvals

Approvers receive an **Outlook actionable card** containing:
- Customer, product, limit
- Document verification status
- Any flagged docs and deviations (with justification + expiry)
- Three buttons: **Approve**, **Request more details**, **Reject**

Clicking a button records the decision in SharePoint with timestamp, Entra ID, and IP — no need to open the portal. Approvals are non-repudiable: the decision is signed by the user's Entra session token.

This is the same mechanism Microsoft uses for Teams shift approvals, Purchase Order workflows, etc. It works inside Outlook on desktop, mobile, and web.

## 8. Security, audit, and compliance

- **Identity:** Entra ID SSO, MFA enforced (per India Factoring policy).
- **Authorisation:** SharePoint list-level permissions per role group.
- **Audit:** every state transition, every approval, every document upload logged to an append-only SharePoint list; retained 10 years (RBI norm).
- **Data residency:** all data stored in your M365 tenant; if data-residency is required, can be pinned to India region.
- **Power Automate governance:** flows run under a dedicated service account, not user accounts. DLP policies prevent connectors from sending data to non-approved destinations (the security risk the RFP itself flagged).
- **Document storage:** SharePoint document library with versioning; supports virus scanning and IRM if required.

## 9. Phased rollout

| Phase | Duration | Scope |
|---|---|---|
| 1 — Foundations | 2 weeks | SharePoint site, lists, Entra groups, base Power App skeleton, Domestic Factoring flow end-to-end |
| 2 — Export + deviations | 2 weeks | Export Factoring, deviation lifecycle, manager actionable-card approvals |
| 3 — SLA & dashboards | 1 week | SLA timers, escalations, Power BI dashboard |
| 4 — UAT & training | 1 week | UAT with 2 RMs + 1 processing + 1 manager, training material, go-live |
| 5 — Hypercare | 2 weeks | Production go-live, daily check-ins, fast bug-fix turnaround |

Total: ~8 weeks calendar from kickoff to production.

## 10. Assumptions

- India Factoring runs M365 with E3 or E5 licences (covers SharePoint, Power Automate, Power Apps included).
- Premium Power Automate / Dataverse not required for v1 (standard connectors suffice).
- No integration to core banking / CRM in v1 — those are v2 deliverables (REST APIs or SharePoint sync).
- File uploads ≤ 100 MB per document (SharePoint default).

## 11. Open questions for India Factoring

1. Actual document checklist per product line — please share current versions.
2. Approval matrix thresholds — current internal policy on amount tiers and approver titles.
3. Customer master — where does this live today (Excel? a separate system?), and should we sync?
4. SLA targets per stage (processing turnaround, manager response).
5. M365 licence tier and tenant region.
6. Any third-party integration on the must-have list for v1 (CIBIL, GST verification, etc.)?
7. Audit retention period — 7 years or 10?

## 12. About this prototype

The prototype shipped alongside this document is a high-fidelity HTML/JS mock of the **target experience**, not the production build. It runs in any browser, demonstrates the full role-by-role journey, and uses placeholder data. Once thresholds, checklists, and integrations are confirmed, the same screens translate directly to Power Apps; the same flow logic translates directly to Power Automate.
