# Project 027 report — Accessible Form Builder

Date: 2026-12-02. Product name: **Fieldwork**. Curriculum level: 3, Frontend Engineering.

## Release status

**PARTIAL — implementation and all local QA gates passed; publication and shared integration pending.**

- Authorized repository: https://github.com/davidkairu1999/027-accessible-form-builder (publication verification pending).
- Exact final published SHA: pending batch release.
- Matching successful CI workflow: pending batch release.
- Verified HTTPS demo: pending deployment and live checks; no working URL claimed yet.
- Portfolio and master-index synchronization: pending batch integration.

## Implemented features

Six typed field variants, stable-ID addition/editing/reordering/removal, label/help configuration, required flags, text-length/numeric constraints, editable select options, live form preview, response validation, inline errors, focusable linked error summary, simulated success, and versioned definition persistence. Keyboard movement, accessible labels/descriptions, focus restoration, responsive layouts, clear failure states, and actual screenshots are included.

Only the schema is saved. Answers stay in memory, clear after successful simulation or definition changes, and never leave the browser. Unknown schema versions, malformed definitions, invalid constraints, and duplicate IDs preserve original storage and block overwrite.

## Architecture and technical decisions

A strict discriminated TypeScript union represents the supported field types. A draft-to-schema boundary prevents invalid settings from replacing the current form. Pure validation and immutable reorder logic remain separate from React components. The preview owns transient answers independently from the persistent definition. Native semantic controls and explicit movement buttons provide usable keyboard alternatives without a drag-and-drop dependency.

Browser testing caught real contrast and label/name defects; the final implementation darkens the affected text and derives compound button names from actual content. This is verified evidence of accessibility iteration, not a full-compliance claim.

## Measured verification

- 35 passing unit/component tests in 2 files.
- 7 passing production-browser tests, including 375/768/1440px layouts, all control types, keyboard focus, persistence, malformed storage, and quota recovery.
- Coverage: 96.29% statements, 97.62% branches, 93.44% functions, 96.05% lines.
- axe: zero violations at the three widths and in the invalid-form state.
- Locked clean installation, ESLint, strict typechecking, and production build passed.
- Dependency audit: zero vulnerabilities reported.
- JavaScript: 237.55 kB / 74.16 kB gzip. CSS: 10.93 kB / 3.07 kB gzip.
- No unexpected page/console errors or failed asset responses in responsive checks.

See [verification](verification.md) for exact evidence and limits. Actual screenshots: [mobile](screenshots/form-375.png), [tablet](screenshots/form-768.png), [desktop](screenshots/form-1440.png). Additional documentation: [README](../README.md), [architecture](architecture.md), [learning guide](learning-guide.md), and [demo](demo.md).

## Limitations and pending learning

The MVP caps schemas at 30 fields and select options at 25. It has no remote submission, arbitrary HTML, schema import/export, multi-tab conflict resolution, or encryption. The email rule is lightweight; human assistive-technology review remains pending.

Reserved independent challenge: **conditional visibility based on earlier answers, with cycle prevention and accessible announcements**. It remains unimplemented. Documentation review, personal code walkthrough, and an independently implemented change are pending. Do not mark this project Completed or claim personal mastery.

## Evidence-based draft résumé bullet

Built a schema-driven React/TypeScript form studio with six field types, runtime-validated definitions, keyboard reordering, and accessible validation feedback; verified 35 unit/component tests and 7 production-browser tests, reaching 96.29% statement coverage and zero axe violations in the tested states.
