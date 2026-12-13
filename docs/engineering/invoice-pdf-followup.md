# Invoice PDF follow-up: branch `fix/invoice-pdf-layout-issue-date`

Branched from `fix/invoice-reliability` (b95f614). Not merged, not deployed. `main` is untouched. Money code (`lib/money.ts`, `formatCurrency`, line/total arithmetic) is unchanged.

## 1. Issue Date overlap

`invoice-pdf.ts` drew each label left-aligned at `right - 90` and each value right-aligned at `right`. "Issue Date" (bold 9pt, ~46pt) and "Dec 13, 2026" (~58pt) therefore overlapped by ~13pt. The block is now two fixed columns: labels left-aligned at `right - META_BLOCK_WIDTH` (160pt), values right-aligned to the page margin, the same right edge as the INVOICE heading and the table.

## 2. Why INV-1004 showed Dec 13, 2026

- The sample generator and test fixture model INV-1004 as a **draft with no `issuedDate`**, sent under a frozen clock of 2026-12-13. For a new draft, stamping the send date is the designed behaviour, so the PDF was faithfully printing a fixture that never contained Nov 25.
- Nothing in the code or fixtures contained Nov 25. The sample therefore did not represent an existing record, and it could not have shown the stored date.
- `deliverInvoice` already rejected `sent` / `paid` invoices in preflight, so a re-send could not change a sent invoice's date. A draft that *carried* a stored date, however, was overwritten with "now". That gap is closed: precedence is (1) date on an earlier delivery message, (2) date stored on the invoice, (3) now, only for a draft that has never had one (`resolveIssuedDate`).
- The INV-1004 samples now use a stored issue date of Nov 25, 2026 (due Dec 9 is exactly the 14 days its notes promise). INV-1008 remains a genuinely new draft and shows Dec 13; its fixture due date moved to Dec 27 so it is not due before it is issued.

## 3. Client contact details: now one structure on all three paths

**Finding (before):** the same invoice printed different Bill To details depending on the sending screen. Client profile printed email, phone and address; the invoice page printed name and company only; the project page loaded all of them and then had them dropped by `sendInvoiceViaChat`. Four loaders each copied fields out of `agencyClients` by hand. This was plumbing drift, not a product decision (the project-page comments say the fields were added precisely so invoices would print them).

**Stored snapshots:** none exist. `InvoiceDocument` has no billing fields (the only "snapshot" patterns in the codebase are project team members). The live `agencyClients` document is the single source, so Bill To reflects the client's profile at send time and the delivered PDF is the record of what was billed. No snapshot was introduced; the data model is unchanged.

**Change:**
- `lib/billing-details.ts`: `BillingDetails` (name required; company, email, phone, address optional), `toBillingDetails()` (trims, drops empty/whitespace/null) and `billingRefFromAgencyClient()` (the one place contact fields are copied out of an `agencyClients` document).
- `get-invoice-profile.ts` and both project loaders use `billingRefFromAgencyClient`; `InvoiceClientRef` gained optional email/phone/address.
- `sendInvoiceViaChat` (invoice + project page) and `sendInvoiceNotification` (client profile) both pass the client through `toBillingDetails`. The three duplicate PDF-client interfaces collapsed into `BillingDetails`.
- Missing optional details are omitted line by line; nothing prints as blank, `undefined` or `null`. If a client has no usable name the PDF falls back to "Unknown client", as the loaders already did.

Evidence: `evidence/pdf/after/` holds INV-1004 sent via each of the three paths (identical text and coordinates; only the random PDF `/ID` differs), plus `INV-1009-minimal-contact.pdf` and `billing-sections-compared.png`.

Note: `address` is stored on `agencyClients` (written on create when non-empty and on edit) and is printed when present. Clients that never had one entered simply have no address line.

## Tests added

- `tests/unit/invoice-issue-date.test.ts`: sent/paid rejected with nothing rendered/posted/committed; stored date preserved on PDF, message and commit; new draft stamped now; earlier delivery wins.
- `tests/unit/send-paths.test.ts`: the same rules through both real entry points, asserting the extracted PDF text. (The old "two paths agree" test, which asserted that Bill To *differed*, was removed.)
- `tests/unit/billing-consistency.test.ts`: real loaders/mappers over one in-memory `agencyClients` document, all three entry points through the real delivery logic and PDF generator; billing section, full text and coordinates must be identical, including with missing, blank and whitespace-only optional fields.
- `tests/unit/invoice-pdf-layout.test.ts`: real text coordinates, labels share a left edge, values share the margin right edge, >=12pt clear gap per row on the widest dates, no overlapping text runs on the page.

All new test files were confirmed to fail when the old behaviour is restored.
