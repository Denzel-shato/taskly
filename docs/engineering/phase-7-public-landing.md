# Phase 7 — public landing page

Status: implementation complete; awaiting visual review.

## Objective

Replace the early editorial placeholder page with a public product introduction that reflects the completed agency and client workspace redesigns.

## Page structure

- Responsive header with product navigation, theme toggle, sign-in and account creation.
- Clear product proposition and primary call to action.
- Genuine agency dashboard screenshot from the authenticated visual baseline.
- Agency-focused product section describing client relationships, project delivery, invoices and conversations.
- Client-focused section with a genuine client dashboard screenshot.
- Public-beta access statement; no subscription charge during the beta.
- Responsive footer and reduced-motion support.

## Screenshot assets

The two public screenshots are derived from the Phase 6 authenticated Playwright visual baseline. They use the fictional review workspace data and are stored as optimized WebP assets under `public/images`. They are presentation captures only and do not change application data or behaviour.

## Product accuracy

The page describes existing capabilities only. It does not claim online payment processing, subscription billing, customer testimonials or unimplemented workflows. The beta statement is explicit that no subscription charge applies during the current beta.

## Boundaries

No Firebase configuration, schema, rules, service, mutation, role permission, business calculation or authentication flow changes. No deployment configuration changes. The landing page uses existing account routes and the existing theme toggle.

## Verification

The public visual baseline suite checks the landing-page heading, both workspace screenshots, agency/client sections, responsive overflow and serious/critical accessibility violations at desktop, tablet and mobile sizes in light and dark themes.
