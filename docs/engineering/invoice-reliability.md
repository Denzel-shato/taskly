# Invoice reliability: branch `fix/invoice-reliability`

Base: `31a3a89`. Nothing here is merged, deployed, or connected to any hosted Firebase project.

## What was wrong, and what changed

| # | Finding | Root cause | Fix |
|---|---------|-----------|-----|
| 1 | Client's PDF read `Status: Draft`, issue date `—` (invoice page and project page) | `send-invoice-via-chat.ts` rendered the PDF from the invoice before the status change | PDF is rendered from the invoice **as it will be once sent** (status `sent`, issue date set). The same issue date is then written to Firestore, so stored date = printed date |
| 2 | `$2,430.50` printed `$2,431`; `$98.50` printed `$99`; `4 x $99` showed `$394` | `lib/format.ts` passed `maximumFractionDigits: 0` | `formatCurrency` always shows the currency's minor unit (JPY still shows none). Totals are computed in integer minor units (`lib/money.ts`), each line rounded once, so printed lines always sum to the printed total |
| 3 | Client profile marked the invoice `sent` first; failed PDF or message left it `sent` with nothing delivered | Status written before delivery | Delivery first, status last. A failure leaves the invoice a draft |

One implementation now serves both entry points (`lib/invoice-delivery.ts`). The two old files are thin wrappers, so the paths cannot drift apart again.

## Send flow

1. **Preflight** (nothing written): must be a draft; line items valid; stored total equals recomputed total to the cent; valid due date.
2. **Resume check**: look for an existing delivery message for this invoice.
3. **Delivery**: render PDF (sent state), upload, post message under deterministic id `invoice_<invoiceUid>`, with `invoiceUid` / `invoiceNumber` / `invoiceIssuedAt` on the message.
4. **Commit**: draft -> sent with the printed issue date.

| Failure | Result | On retry |
|---------|--------|----------|
| Preflight rejects | Nothing written | Fix the draft |
| PDF / upload / message fails | Invoice stays draft, nothing delivered | Full send |
| Cannot check for earlier delivery | Refuses to send (avoids a duplicate) | Full send |
| Delivered, status write fails | Invoice stays draft, client has the PDF. UI says so | Finishes the status change only. No second message. Original issue date reused |

Duplicate-send prevention, three layers: same-tab clicks join one in-flight send; the deterministic message id plus create-only message rules mean a second message cannot be stored (verified in the emulator rules suite, which CI runs); the invoice rule only allows draft -> sent once.

Known residual: two browser tabs sending at the same instant can each upload a PDF before one create is refused. The loser leaves one orphaned Storage object; no duplicate message or status change results.

## Behaviour changes to be aware of

- `formatCurrency` (shared formatter) now shows cents everywhere it is used: client profile, create-invoice dialog, PDF, chat message. The invoices list/detail/project cards already used their own cent-preserving formatters.
- Totals are recomputed exactly. Existing drafts saved with float residue (`0.30000000000000004`) are accepted if they round to the same cents.
- A draft whose stored total disagrees with its lines is refused at send with "open the draft and save it again". New, intentional.
- The send button on the client profile previously swallowed errors silently; it now shows the message.
- The client-facing PDF no longer prints a status row. The approved document is stable after delivery and payment; state remains visible in Taskly's invoice workspace.

## Evidence

- `tests/unit` (35 tests): money arithmetic, delivery state machine, and **both real entry points** run against an in-memory backend that enforces create-only messages and draft -> sent only, with real PDFs whose text is extracted and asserted.
- `tests/rules` (emulator): invoice transitions, create-only messages, the resume query, `users` read behaviour. Requires the Emulator Suite; CI job `rules`.
- `tests/samples` -> `docs/engineering/evidence/pdf/{before,after}`: PDFs from the original commit and from this branch.

## Commands

```
npm test                      # unit, 35 tests
npm run samples:pdf           # regenerate after-fix PDFs
npm run test:rules            # emulator rules tests (needs JDK 21+)
npm run rules:diff -- file    # compare exported deployed rules with the README copy
```

## Needs hosted staging?

Nothing in this branch does. Remaining items that genuinely cannot be proven offline: a real upload through Firebase Storage on a deployed Vercel preview, and the deployed-rules export (read-only, from the existing `taskly0` console). Both are done by you reading, not by a second project.


## Client-facing PDF visual design

The follow-up change on `fix/invoice-pdf-approved-design` aligns the delivered PDF with the approved "The Client File" document plate: serif invoice title and notes, ruled Bill to / Issued / Due row, quiet line-item register, exact currency figures, and a double-rule Total due section. It uses the bundled Newsreader, Schibsted Grotesk and IBM Plex Mono typefaces. All three invoice entry points continue to use the same `deliverInvoice()` and `generateInvoicePdf()` path; delivery ordering, issue-date resolution, billing-detail mapping and exact minor-unit arithmetic are unchanged.
