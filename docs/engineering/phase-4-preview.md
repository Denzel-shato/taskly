# Phase 4 hands-on review (local emulator)

This is an isolated preview, not production. The owner reviewed the Phase 4 screenshots and approved the visual direction. A local interactive review was deferred because the 2014 MacBook Air's macOS 11 runtime cannot execute the current esbuild binary (built for macOS 12) and no Java runtime is installed. Do not modify the lockfile or production environment to work around that. The owner chose to proceed from the screenshots.

The Phase 4 CI run passed on GitHub Actions using Node 22 and Java 25 on Linux. The workflow runs the Firebase Auth, Firestore and Storage emulators with demo-only configuration.

If a hands-on local review is wanted later, use a compatible computer or a remote Linux development environment. Keep all preview data in the isolated demo-taskly emulators; never substitute production Firebase configuration.

The preview seed script creates fictional agency and client accounts, a linked client, three projects, five invoices and a sample conversation. It does not clear existing emulator data when invoked from the command line, but re-seeds the same fixture documents. Restarting emulators without export discards their data.

Demo accounts: agency@taskly.test and client@taskly.test. Both use the local-only fixture password printed by the seed command. Registration also works against the emulator; verification links are emitted locally, not sent to real inboxes.

The public client and invoice specimens are explicitly labelled as fictional interface previews until the actual record screens are redesigned. The landing page is intentionally a first-stage introduction; its full product walkthrough and actual feature screenshots will be added after the workspace redesign is complete. Legal/contact/password-recovery routes remain separate owner decisions.
