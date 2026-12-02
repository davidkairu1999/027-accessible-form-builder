# Verification record

Date: 2026-12-02 (America/New_York). Executed locally with existing Node 24.22.3, npm, TypeScript 6.0.3, Vite 8.4.1, Vitest 5.1.2, and Playwright 1.65.1. All test answers are fictional.

| Required check | Observed result |
| --- | --- |
| `npm ci` | Passed; 206 packages installed from the lockfile |
| `npm run lint` | Passed |
| `npm run typecheck` | Passed |
| `npm test` | 35 tests passed across 2 files |
| `npm run build` | Passed; 19 modules transformed |
| `npm run test:e2e` | 7 production-browser tests passed in 8.4 seconds |
| `npm audit` | 0 vulnerabilities |

V8 coverage: **96.29% statements (208/216), 97.62% branches (247/253), 93.44% functions (57/61), 96.05% lines (195/203)**. The domain module has 100% statements, functions, and lines, and 97.38% branches. Coverage excludes the mounting entry, test setup, and declarations; it does not prove complete behavior.

Production output: JavaScript **237.55 kB** (**74.16 kB gzip**), CSS **10.93 kB** (**3.07 kB gzip**), HTML **0.60 kB** (**0.36 kB gzip**). These are build measurements, not performance claims.

## Verified behavior

- All six field variants produce valid schemas; invalid kinds, bounds, options, and common fields are rejected.
- Immutable field ordering preserves stable IDs; duplicate IDs and unknown stored versions block loading.
- Labels/help/required state, text lengths, numeric ranges, and select options are editable through a validated save boundary.
- Required, optional, numeric, email, text-length, select-membership, and checkbox response rules are tested.
- Definitions survive reload; preview answers never enter storage and clear after successful simulation or schema changes.
- Malformed stored definitions are preserved. Quota failures keep current state and explicit retry succeeds.
- Keyboard skip navigation, reordering focus, error-summary focus, error-link focus, and cancellation/confirmation of removal pass.
- Production layouts pass width assertions at 375, 768, and 1440px with no horizontal overflow.
- axe reports **zero violations** at all three widths and in the invalid-form state. No unexpected page/console errors or failing asset responses occurred in responsive checks.
- Actual screenshots at all three widths are committed under `docs/screenshots/`; desktop and mobile captures were visually inspected for clipping and readability.

## Issues found and resolved

The first browser pass identified insufficient contrast in a small introductory label and accessible-name mismatches in compound configure buttons. The label color was darkened. Configure buttons now derive their names from their actual content with explicit whitespace, preserving visible labels and avoiding an overriding name that omits text. Final scans and keyboard checks passed after these fixes. Test locators were made role-specific to distinguish preview fields from similarly named configuration buttons.

The Playwright core dependency is pinned to 1.65.1 through an override so axe and the test runner share compatible page types. The matching Chromium browser was used for the production tests.

## Limits

Automated scans and scripted keyboard checks do not certify full WCAG compliance. Human screen-reader review is pending. Browser-local storage is unencrypted and evictable, with no concurrent-tab merge. The lightweight email rule is not an exhaustive standards validator. CI, publication SHA, deployment, and shared curriculum integration require their own release verification.

## Verified release checkpoint

The public repository, tested application SHA, successful workflow and verified live demonstration are recorded in [the release checkpoint](release.md). Application status is **Implemented**; personal learning remains pending.
