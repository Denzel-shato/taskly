# Portfolio screenshots

Dedicated CI-only capture tooling. The real application UI, routes and Firebase SDK queries are exercised against local Auth and Firestore emulators with fictional data.

The preparation script rewrites Firebase configuration only in the disposable GitHub Actions checkout to use the fixed demo project and loopback emulators. Storage is not exercised; external browser requests are refused. The emulator-only rules are deliberately permissive for authenticated fixture accounts; **this is not a test of production access rules**. Never deploy or copy these rules or the rewritten configuration.

The workflow uses a read-only GitHub token, no production credentials, fresh ephemeral local passwords and a browser restricted to loopback. It captures 1440×900 and 390×844 viewports at 2×. Each verified capture is added to a manifest; partial outputs are retained on failure. Inspect the images and manifest before publishing, and label them as synthetic demo data. No application source files are modified in Git.

Run through GitHub Actions on the `portfolio/screenshot-capture` branch. The workflow does not deploy.
