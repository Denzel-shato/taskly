# Taskly redesign — foundation handoff

Status: implementation in progress  
Branch: `redesign/phase-2-foundations`  
Base: `fix/invoice-pdf-layout-issue-date`

## Scope and safeguards

This branch starts from the latest invoice-fix branch, preserving the send-reliability work, exact minor-unit money handling, sent-status PDF rendering, issue-date corrections and PDF regression tests.

The foundation work does not redesign application screens or change business behaviour. The only protected-path exception is `app/lib/firebase/client.ts`, which now reads its Firebase configuration from environment variables as explicitly approved in the Phase 2 handoff. The CI guard rejects changes to `lib/`, `services/`, `types/`, `hooks/`, mutation files, `get-*.ts` and `derive*.ts` outside that exception.

Nothing is merged or deployed by this branch. Production Firebase rules and data are not changed.

## Local emulator setup

1. Copy `.env.example` to `.env.local`.
2. Install dependencies with `npm ci`.
3. In one terminal, run `npm run emulators`.
4. In another terminal, run `npm run dev`.

The local example uses only the `demo-taskly` project ID. Auth, Firestore and Storage connect to local emulator ports 9099, 8080 and 9199. The Storage emulator uses a deny-all test rule until a verified test copy of the deployed Storage rules is supplied.

The Firebase client refuses to initialize if required configuration is missing. It also refuses the production `taskly0` project unless both `NEXT_PUBLIC_APP_ENV` and the host deployment environment are `production`. Demo project IDs cannot be used without the emulators.

## CI and tests

The redesign workflow runs:

- TypeScript type checking.
- Unit tests and invoice PDF sample generation.
- A lint-debt check against the audit baseline (40 errors, 53 warnings); the goal is to prevent the redesign from increasing existing debt.
- A production build using local fonts and demo-only environment values.
- Firestore rules tests against the Firebase emulator.
- Playwright route checks and an axe accessibility scan against Auth, Firestore and Storage emulators.
- First-viewport visual captures for the landing, login and sign-up pages at 1440×900, 1024×768 and 390×844 in light and dark colour schemes.

Playwright and axe are installed temporarily in CI so the runtime dependency graph and lockfile remain unchanged. For local browser tests, install them with:

```bash
npm install --no-save --package-lock=false @playwright/test @axe-core/playwright
npx playwright install chromium
npm run emulators
# In another terminal:
npm run test:e2e
```

The current axe run records the unchanged application's findings as a JSON artifact and does not block on pre-existing violations. The first login scan found a critical button-name issue and a serious contrast issue. The later design and hardening phases must reduce serious and critical findings to zero; CI can enforce that with `ACCESSIBILITY_ENFORCE=true` once those fixes land.

The first visual capture set covers public/authentication screens only. The complete authenticated baseline still needs the fictional agency dataset and the safe authenticated review setup described below.

## Staging remains a manual prerequisite

The Phase 2 staging handoff asks the project owner to export the current Firestore and Storage rules, create a separate `taskly-staging` Firebase project, apply the rules and indexes, and provide the six web-app configuration values plus the hosting provider. That work requires access to the Firebase console and may require enabling Blaze for Storage; this branch does not create a billable cloud project or touch production.

The existing `tests/rules/firestore.readme-copy.rules` is a test-only copy of the README rules and is not confirmed to match deployed production rules. It must never be deployed. The Storage emulator fixture is deny-all, not a substitute for the deployed Storage rules. Once the owner-provided exports and staging configuration are available, the test suite can be extended to cover the authenticated seeded dataset without connecting to `taskly0`.

## Typography assets

The approved type roles are self-hosted:

- Schibsted Grotesk variable, 400–900.
- Newsreader variable, roman and italic, 200–800, with optical sizing enabled through `.taskly-optical`.
- IBM Plex Mono, 400.

The corresponding SIL Open Font License files are stored beside the fonts in `public/fonts`. The current app keeps its legacy body typography while the new font variables are loaded; Phase 3 will apply the new roles through the design-system components.

Important figure note: the upstream Schibsted font's `tnum` feature also changes punctuation widths. The concept plates used a working font copy with comma, period, colon and semicolon removed from that substitution. That modified binary was not supplied to this repository, so this branch deliberately does not apply `tabular-nums` to whole currency strings. Phase 3 must either use the approved punctuation-safe font file or apply tabular figures to digit runs only, leaving punctuation outside the feature.

## Reference board traits carried forward

The original reference board is a trait study, not a request to copy the referenced products:

- Linear: calm, dense rows and keyboard-first command results.
- Stripe hosted invoices: an invoice that reads as a trusted document.
- Attio: the record as the centre of the screen.
- GOV.UK summary lists and tag guidance: ruled label/value pairs and statuses written in words.
- Butterick: few, thin rules rather than boxed tables.
- The portfolio art direction: tokens, label gutter and restrained rules, without importing its editorial scale into the app.

## Next gates

1. Get the foundation workflow green and review the uploaded screenshots.
2. Complete the authenticated fictional-data baseline when staging configuration/rules are available, or seed the emulator using verified data shapes.
3. Close the foundation phase.
4. Begin Roadmap Phase 3: design system and shell, with a component gallery reviewed in both themes and on mobile.
