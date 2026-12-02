# Project 027 — Accessible Form Builder

**PASS — Implemented. Personal learning remains pending; this is not Completed.**

Verification date: 2026-12-02.

## Published application evidence

- Public repository: [027-accessible-form-builder](https://github.com/davidkairu1999/027-accessible-form-builder).
- Verified application commit: [`567bf5b2d9bee5c0e4523a255193a5c4f0a305a5`](https://github.com/davidkairu1999/027-accessible-form-builder/commit/567bf5b2d9bee5c0e4523a255193a5c4f0a305a5).
- Matching successful validation/deployment: [GitHub Actions run 46924124137](https://github.com/davidkairu1999/027-accessible-form-builder/actions/runs/46924124137).
- Verified live HTTPS demonstration: [Accessible Form Builder](https://davidkairu1999.github.io/027-accessible-form-builder/).
- The full 7-test browser suite passed against this live site on 2026-12-02, including project-specific functionality and responsive accessibility.

The application commit above identifies the tested implementation. Later documentation-only checkpoints do not change that implementation. The consolidated batch release ledger records each final published HEAD and its matching workflow, plus the separate portfolio and master-index release SHAs.

## Implemented scope

A schema-driven form studio with six field types, keyboard reordering, validated settings, accessible response errors, and local preview simulation. Only definitions persist; personal learning remains pending.

Technologies: React 19, Strict TypeScript, Vite, CSS, Vitest, React Testing Library, Playwright, axe-core, ESLint, GitHub Actions, localStorage.

## Architecture

A discriminated TypeScript field union and runtime validator separate schema rules from React. A validated draft-to-schema boundary controls edits. The preview owns transient answers independently; schema changes or successful simulation clear answers, and storage contains definitions only.

## Engineering challenges

- Supporting six distinct control types with consistent labels, help text, required state, and appropriate constraints.
- Keeping invalid drafts out of the schema and stale answers out of changed previews.
- Connecting inline validation to a focusable summary and invalid controls while preserving keyboard field order and identity.

## Technical decisions

- Use native semantic inputs and explicit Up/Down controls rather than drag-only ordering.
- Persist versioned definitions under a project-specific key and never transmit or save preview answers.
- Preserve malformed storage, expose quota retry, and reserve conditional visibility for independent practice.

## Verification evidence

- 35 unit/component tests and 7 production-browser tests passed.
- V8 coverage: 96.29% statements, 97.62% branches, 93.44% functions, and 96.05% lines.
- Zero axe violations at 375/768/1440px and in the invalid-form state; keyboard reordering, error focus, all controls, answer-clearing, and storage recovery verified.
- Clean install, lint, strict typecheck, production build, and audit passed with zero reported dependency vulnerabilities.

All required local commands ran: `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`, `npm audit`. Coverage is measured unit/component coverage within each documented source scope; browser-only behavior is additional evidence. Automated accessibility checks do not establish full WCAG compliance.

Actual functioning-application screenshots: [375px](screenshots/form-375.png) · [768px](screenshots/form-768.png) · [1440px](screenshots/form-1440.png).

## Documentation

[Setup](../README.md), [architecture](architecture.md), [verification and production asset sizes](verification.md), [demo](demo.md), [learning guide](learning-guide.md), [release checkpoint](release.md).

## Limitations

Only form definitions persist. Preview answers are never transmitted or stored and successful simulation clears them. Arbitrary HTML/scripts and external submission services are excluded.

## Reserved independent challenge

Add conditional field visibility based on previous answers, with cycle prevention and accessible announcements. **Unimplemented and reserved for the learner.**

- Pending personal review: discriminated field schemas, runtime validation, and draft commit boundaries.
- Pending personal walkthrough: error-summary focus, keyboard ordering, and separation of answers from persisted definitions.
- Pending independent practice: conditional field visibility with cycle prevention and accessible announcements.

Documentation review: **pending**. Personal code walkthrough: **pending**. Independently implemented change: **pending**. No personal mastery or real commercial impact is claimed.

## Evidence-based draft résumé bullet

Built accessible form builder using React and strict TypeScript; a discriminated TypeScript field union and runtime validator separate schema rules from React. A validated draft-to-schema boundary controls edits. The preview owns transient answers independently; schema changes or successful simulation clear answers, and storage contains definitions only. Verified with 35 unit/component tests, 7 production-browser tests, responsive accessibility scans and a successful GitHub Pages deployment. This draft describes engineering evidence, not completed personal study.
