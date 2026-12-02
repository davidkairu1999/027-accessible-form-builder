# Fieldwork — Accessible Form Builder

Project 027 of Project 100. A React and strict TypeScript form studio with a schema editor and a working, accessible local preview. It is an educational design tool: use fictional answers, and nothing is submitted to a service.

![Fieldwork form studio](docs/screenshots/form-1440.png)

## Install and run

Use Node 24.22.3 (`.nvmrc`) and npm. There are no secrets, environment variables, or backend requirements.

```sh
npm ci
npm run dev
```

Open the printed URL with `/027-accessible-form-builder/`. For the production build:

```sh
npm run build
npm run preview
```

## Features

- Six typed field variants: text, email, number, select, checkbox, and textarea.
- Stable-ID field creation, label/help editing, required controls, and confirmed removal.
- Keyboard-accessible Up/Down reordering with focus and position announcements.
- Text-length and number-range constraints; validated, unique select options.
- Live semantic preview, inline errors, a linked focusable error summary, and simulated success.
- Versioned runtime-validated persistence of **definitions only**; clear storage failure and retry states.
- Responsive studio and preview at mobile, tablet, and desktop sizes.

New installations start with a fictional project-brief template. The schema is stored only under `project100:027:definition:v1`. Preview answers exist in memory, clear after success or a definition change, and are never transmitted or persisted. No arbitrary HTML, executable schema content, analytics, or third-party submission service is supported.

## Quality checks

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
npm audit
```

Install the matching Chromium binary if needed: `npx playwright install chromium`. Browser tests run the production build. CI installs its browser and system dependencies. See [actual verification results](docs/verification.md).

## Documentation

- [Architecture](docs/architecture.md)
- [Learning guide](docs/learning-guide.md)
- [Verification](docs/verification.md)
- [Demo and screenshots](docs/demo.md)
- [Project report](docs/project-report.md)

Definitions are limited to 30 fields and 25 options per select. Browser storage is unencrypted and may be cleared or evicted. There is no multi-tab merge or remote synchronization. A malformed stored definition is preserved and blocks further persistence until manually repaired or cleared. Use one editing tab and retain unsaved work before reload.

The reserved independent challenge is **conditional field visibility with cycle prevention and accessible announcements**. It remains unimplemented. Personal learning milestones remain pending.

## Verified release checkpoint

The public repository, tested application SHA, successful workflow and verified live demonstration are recorded in [the release checkpoint](docs/release.md). Application status is **Implemented**; personal learning remains pending.
