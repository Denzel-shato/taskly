# Phase 4 — account entry, first batch

Based on f97e15e (66 unit, 14 Firestore, 38 browser tests passing).
Account entry uses approved typography, rules and focus treatment. Existing Firebase calls, validation schemas, role values, form names and redirects are retained. Password visibility controls are labelled. Email verification is the real completion gate.

Links to nonexistent legal, recovery and security destinations are omitted on the new account screens until the owner approves content or new recovery functionality. Removed credential-containing debug output from the signup presentation component. No new authentication flow, production Firebase change or dependency.

The public landing, real client/invoice product captures and legal/contact decisions remain outstanding. The 404 and error pages provide real recovery links. The old public landing is unchanged in this batch. Full CI and visual review are required.
