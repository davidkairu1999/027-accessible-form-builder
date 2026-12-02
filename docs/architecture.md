# Architecture and decisions

## Data flow

`schema.ts` defines the discriminated `Field` union, runtime validator, factory, pure reorder function, draft-to-schema boundary, response validation, and persistence. Fields share stable UUIDs, labels, help text, and required state. Each variant carries only its relevant constraints: text lengths, numeric bounds, or select options.

`App.tsx` owns the current definition and selected field. It renders the palette/structure list, `FieldEditor.tsx`, and `Preview.tsx`. A valid field save replaces one record immutably; moves operate on a copied list. Every schema mutation increments the preview revision and remounts the preview, deliberately clearing answers and obsolete errors.

`FieldEditor` holds a temporary draft. Save converts string settings into typed constraints and validates the complete candidate. Invalid settings remain a draft with an error; they never replace the valid schema. Selecting a different field discards unapplied draft edits, as the interface explains. Field type is chosen on creation; create a new field when a different type is needed.

`Preview` owns only transient answers, errors, and success feedback. Submit runs `validateAnswers` over the current schema. On failure it focuses an accessible summary whose links focus the matching invalid controls. On success it clears answers and reports a local simulation. No fetch, submission backend, analytics, or answer serialization occurs.

## Constraints and semantics

- Labels: trimmed 1–100 characters; help text: up to 300 characters.
- Text/email/textarea: optional whole-number length bounds from 0 to 2000, inclusive. Validation trims surrounding whitespace before measuring.
- Number: optional finite minimum/maximum; decimal values allowed and bounds inclusive. Empty optional numbers pass.
- Select: 1–25 unique options, each 1–80 characters. Blank draft lines are ignored. Responses must match a configured option.
- Checkbox: required means checked. Optional unchecked values pass.
- Schema: at most 30 fields, unique UUIDs, supported variants only. Unknown versions and invalid records are rejected as a whole, never partially dropped.

The email rule is intentionally lightweight for an educational MVP. It checks a plausible local-part/domain shape, without DNS checks or exhaustive standards compliance. React renders labels/help/options as text; arbitrary markup and scripts are not interpreted.

## Definition persistence

The exact localStorage key is `project100:027:definition:v1`. The version-1 envelope contains `fields` only. Absence loads a fictional starter; an intentionally empty saved array remains empty. Malformed JSON, invalid fields, duplicate IDs, unsupported versions, and read failures block writes and show a preservation warning. Valid in-memory edits remain usable. Failed writes show retry without rolling back the interface.

Browser storage is unencrypted, evictable, and has no remote backup. Concurrent tabs have last-writer behavior rather than conflict resolution. No other project’s keys, caches, or databases are touched.

## Accessibility and layout

All controls use visible labels and native form elements. Help and errors are attached through `aria-describedby`; invalid state uses `aria-invalid`. Required fields expose native `required` and a visible marker. The editor offers explicit movement buttons, stable focus after reordering, and live announcements. Native confirmation prevents accidental field deletion. The summary is focusable, names its error count, and links to invalid fields. Visible focus, a skip link, flexible grids, readable mobile controls, and reduced-motion support are included.

Automated axe scans and keyboard tests provide bounded evidence. They do not replace human screen-reader assessment or establish full WCAG compliance.
