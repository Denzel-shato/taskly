# Remediation backlog (not in this branch)

| Item | Where | Notes |
|------|-------|-------|
| **View** and **Download PDF** row actions do nothing | `ClientInvoicesTable.tsx` (DropdownMenuItem) | Plates link the invoice number to the existing invoice page. Download can reuse `generateInvoicePdf` on the projected invoice |
| **Export** button does nothing | `ClientInvoicesTable.tsx` | Same file, same pattern; decide CSV or remove |
| `users` profile read too wide | Firestore rules + `AgencyClients.ts` | See `access-findings.md`; code change before rule change |
| Storage read access too wide | Storage rules | Needs deployed rules first |
| Attachment URL host check | `isValidAttachment` | Test-only workaround today |
| `resend` installed, nothing sends email | `package.json` | Invoice delivery is chat only; no notification emails exist |
| Status row on client-facing PDF | `invoice-pdf.ts` | Can go stale once paid |
| Local `formatCurrency` copies in 5 components | invoices list/detail, project card | Consolidate onto `lib/money.ts` |
| `ClientTable`, `PaymentsCard`, `RevenueCard` format money with bare `toLocaleString()` | dashboard | Not currency-aware |
| Pre-existing lint: `any` in `invoice-mutations.ts`, unused imports in `message-mutations.ts` | | Untouched |
| Orphaned Storage object when two tabs send simultaneously | `sendMessage` | Cosmetic |
