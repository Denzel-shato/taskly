# Profile and Storage access: investigation (no changes made)

Status: **provisional**. Conclusions below rest on the README copy of the rules. The deployed rules have not been seen. Export them (Firestore > Rules, Storage > Rules, read only, do not publish) and run `npm run rules:diff -- exported.rules` before relying on any of this.

## `users/{uid}` readable by any signed-in user (README rules)

Characterised in `tests/rules`: a signed-in user can read any profile and list the whole collection. Sign-up is open, so any account can enumerate names, emails, and any phone or address stored on agency profiles.

Every read of `users` in the code, found by exhaustive search:

| Caller | Reads | Needs cross-user read? |
|--------|-------|------------------------|
| `dashboard/page.tsx`, `dashboard/layout.tsx` | own profile | No |
| `get-agency-branding.ts` | own profile (agency sending an invoice) | No |
| `settings/lib/agency-mutations.ts` | own profile (write) | No |
| `AgencyClients.findUserIdByEmail` | query `email == X`, uses only the doc id | **Yes, the single legitimate cross-user read** |

So the rule is far wider than any workflow needs. The one workflow to preserve is "adding a client links an existing account", which needs only an email -> uid answer.

Options, none implemented:

1. **Drop the lookup.** A pending client already self-links on sign-in (the `agencyClients` rule allows it for a verified matching email, and `AgencyClients.ts` already activates pending relationships). Cost: the relationship stays `pending` until the client signs in, which changes today's auto-active behaviour you chose to keep.
2. **Server lookup** in a Vercel route handler using the Admin SDK, returning only the uid for the signed-in agency. Needs a service-account key as a Vercel secret; no new Firebase project and no billing change.
3. **Directory document** `userDirectory/{emailHash}` -> `{uid}` written at sign-up, readable by signed-in users. Smaller exposure but still an email-existence oracle.

Then tighten `users` read to owner only. Order: ship the replacement lookup, then the rule, then re-run `tests/rules` (the characterisation tests must be changed deliberately).

## Storage

Not testable yet: Storage rules are not in the repository and the README only describes them. Reading the README description: signed-in users can read `messages/...` and `users/{agencyId}/logo/...`; invoice PDFs live under `messages/`, so any signed-in user holding a path could fetch a client's invoice. Download URLs also carry tokens and are shareable by design. This needs the deployed Storage rules before any conclusion. Candidate direction once seen: restrict `messages/{agencyId}/{clientId}/...` reads to the agency and the linked client via a `get()` on `agencyClients`, keep logo reads signed-in.

## Related: rules reject emulator attachment URLs

`isValidAttachment` only accepts `https://firebasestorage.googleapis.com/`. Harmless in production; it is why the emulator tests use a test-only patched copy. Production file untouched.
