# Invoice PDF follow-up: branch `fix/invoice-pdf-layout-issue-date`

Branched from `fix/invoice-reliability` (b95f614). Not merged, not deployed. `main` is untouched. Money code (`lib/money.ts`, `formatCurrency`, line/total arithmetic) is unchanged.

## 1. Issue Date overlap

`invoice-pdf.ts` drew each label left-aligned at `right - 90` and each value right-aligned at `right`. "Issue Date" (bold 9pt, ~46pt) and "Dec 13, 2026" (~58pt) therefore overlapped by ~13pt. The block is now two fixed columns: labels left-aligned at `right - META_BLOCK_WIDTH` (160pt), values right-aligned to the page margin, the same right edge as the INVOICE heading and the table.

## 2. Why INV-1004 showed Dec 13, 2026

- The sample generator and test fixture model INV-1004 as a **draft with no `issuedDate`**, sent under a frozen clock of 2026-12-13. For a new draft, stamping the send date is the designed behaviour, so the PDF was faithfully printing a fixture that never contained Nov 25.
- Nothing in the code or fixtures contained Nov 25. The sample therefore did not represent an existing record, and it could not have shown the stored date.
- `deliverInvoice` already rejected `sent` / `paid` invoices in preflight, so a re-send could not change a sent invoice's date. A draft that *carried* a stored date, however, was overwritten with "now". That gap is closed: precedence is (1) date on an earlier delivery message, (2) date stored on the invoice, (3) now, only for a draft that has never had one (`resolveIssuedDate`).
- The INV-1004 samples now use a stored issue date of Nov 25, 2026 (due Dec 9 is exactly the 14 days its notes promise). INV-1008 remains a genuinely new draft and shows Dec 13; its fixture due date moved to Dec 27 so it is not due before it is issued.

## 3. Client contact details differ between the two send paths

| Path | Client data the screen holds | Printed in Bill To |
|------|------------------------------|--------------------|
| Client profile -> `sendInvoiceNotification` | full client incl. email, phone, address | all of it |
| Invoice page -> `sendInvoiceViaChat` | `InvoiceClientRef`: uid, name, company | name, company |
| Project page -> `sendInvoiceViaChat` | `ProjectClientRef`: uid, name, company, email, phone, address | name, company only (the rest is dropped) |

Verdict: **not an intentional product decision; an accident of data plumbing**, and partly a regression.
- `send-invoice-via-chat.ts` justifies the gap as avoiding "an extra fetch", but `get-invoice-profile.ts` already reads the whole `agencyClients` document and keeps three fields.
- `types/project.ts` and `get-client-project-profile.ts` state that email/phone/address were added to the project client ref *so invoices sent from a project page print a correct billing header*. The wrapper then discards them.
- The same invoice therefore reaches a client with different Bill To details depending on which button was pressed. `send-paths.test.ts` ("the two paths agree") currently pins this difference.

Not changed here. Suggested fix, small: add optional email/phone/address to `InvoiceClientRef`, populate them in `get-invoice-profile.ts`, and pass the client through whole in `sendInvoiceViaChat`. Then flip the agreement test to require identical PDFs. Note `address` is a known gap: it is not yet saved to Firestore.

## Tests added

- `tests/unit/invoice-issue-date.test.ts`: sent/paid rejected with nothing rendered/posted/committed; stored date preserved on PDF, message and commit; new draft stamped now; earlier delivery wins.
- `tests/unit/send-paths.test.ts`: the same rules through both real entry points, asserting the extracted PDF text.
- `tests/unit/invoice-pdf-layout.test.ts`: real text coordinates, labels share a left edge, values share the margin right edge, >=12pt clear gap per row on the widest dates, no overlapping text runs on the page.

Both new test files were confirmed to fail when the old behaviour is restored.
