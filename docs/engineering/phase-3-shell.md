# Phase 3 — authenticated shell integration

Base: ffd7083 (all existing CI checks passed, 36 browser tests).

The actual gallery screenshots were reviewed at desktop and mobile sizes, in both themes. The integration connects the shared shell to the existing authenticated route boundary. It preserves the auth observer, verification redirect, relationship activation, profile fetch, role permissions, sign-out confirmation, and the existing record search functions. The previous home-page header and ambient glows are removed to avoid duplicate navigation. Mobile agency navigation exposes remaining permitted routes through More; client navigation remains limited by existing RBAC (Documents and Calendar are not granted to clients). Quick add keeps its existing navigation-only behavior. The theme bridge keeps legacy page surfaces readable while the screen-specific redesign is pending.

The current gallery is a component review, not a completed client file or invoice redesign. Visual verification of the integrated shell and full CI are required before closing Phase 3. No production Firebase or deployment changes. The public/auth baseline captures now wait for the expected heading to avoid capturing loading states.
