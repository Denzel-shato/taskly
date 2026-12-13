# Phase 4 hands-on review (local emulator)

This is an isolated preview, not production. Use Node 22 and a Java runtime supported by the Firebase emulator. The current CI uses Node 22 and Java 25 on Linux. On older macOS versions, native packages or Java may be incompatible; do not modify the lockfile to bypass that. Use a compatible computer instead if needed.

From a clean checkout of redesign/phase-4-public-auth (after successful CI):

1. Run npm ci.
2. Copy .env.example to .env.local in the preview checkout only. Never overwrite your production settings.
3. In terminal 1 run npm run emulators.
4. In terminal 2 run node --env-file=.env.local scripts/seed-preview.mjs.
5. In terminal 2 run npm run dev and open http://localhost:3000.

The seed script writes the fictional workspace, one linked client, three projects, five invoices and a sample conversation to the local demo-taskly emulators. It does not clear existing emulator data when invoked from the command line, but re-seeds the same fixture documents. Restarting the emulators without export discards their data.

Sign in with agency@taskly.test or client@taskly.test; both use the local-only fixture password printed by the seed command. Registration also works against the emulator; verification links are emitted locally, not sent to real inboxes.

Review the public landing, auth entry, navigation, account search, theme switch and both roles. Record screen interiors are still awaiting the next phases. The public client and invoice specimens are explicitly labelled as fictional interface previews until real redesigned record captures can replace them. The legal/contact/password-recovery routes need separate owner approval; no misleading links were added.

Stop before Phase 5 until the owner has experienced and approved this build.
