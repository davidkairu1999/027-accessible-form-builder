# Learning guide — personal work pending

Documentation review, a personal code walkthrough, and an independently implemented change remain pending.

## Source-reading order

1. `src/schema.ts`: compare the TypeScript union with `isField` runtime checks.
2. `createField`, `fieldDraft`, and `applyDraft`: trace a numeric constraint from an input string into the typed schema.
3. `moveField`: explain how ordering changes while field identity remains stable.
4. `validateAnswers`: inspect required, optional, numeric, text, email, and select behavior.
5. `FieldEditor.tsx`: identify temporary drafts and the commit boundary.
6. `Preview.tsx`: trace inline errors, summary focus, error-link focus, and successful answer clearing.
7. `App.tsx`: follow persistence and preview revisions; then compare unit, component, and production-browser tests.

## Prediction exercises

- What happens when minimum length exceeds maximum length and Save is selected?
- A required select has a saved option removed. Why does the preview clear its answers after a schema mutation?
- Move a field twice, reload, and predict its UUID and position.
- Compare a missing definition key with a valid empty field array.
- Predict what is serialized after entering a fictional email and testing submission.
- Explain the difference between an empty optional number and numeric zero.

## Debugging exercises

- Temporarily remove uniqueness checking from select options and find the test that detects it.
- Make the reorder function mutate its input; use the existing invariant test to identify the regression.
- Simulate a quota failure and demonstrate definition preservation plus retry.
- Break an error-summary link and write a keyboard assertion that detects the focus failure.

## Interview questions

- Why is a discriminated union useful for schema-driven controls?
- Why does static typing not make persisted JSON trustworthy?
- What belongs in domain validation versus native browser constraints?
- How should validation errors be announced without overwhelming screen-reader users?
- Why should answers and definitions have different persistence policies?
- What would a safe schema migration need to guarantee?
- Which accessibility claims cannot be established from axe alone?

## Reserved independent challenge — unimplemented

Add conditional field visibility based on earlier answers. Define a typed condition model, prevent dependency cycles, clear or deliberately retain hidden answers, and announce visibility changes accessibly. Add focused tests and explain the trade-offs independently before any learning flag becomes complete.
