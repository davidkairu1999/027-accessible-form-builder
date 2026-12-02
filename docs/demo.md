# Demo walkthrough

Only use fictional answers. The application performs no network submissions and never persists preview answers.

1. Run `npm ci`, `npm run build`, and `npm run preview`; open `/027-accessible-form-builder/` at the displayed origin.
2. Explore the fictional project-brief template. Select a field, edit its label/help, and choose Save field.
3. Add an Email field and label it “Fictional email.” Add a Number field with minimum 2 and maximum 5.
4. Use Up/Down buttons with Tab and Enter to reorder a field. Reload to observe the saved schema and stable IDs.
5. Change the select options, one per line. Try duplicates or an inverted range to see settings validation.
6. Test an empty submission. Focus moves to the error summary; activate a link to move to an invalid field.
7. Fill plausible fictional values, use `alex@example.test` for email, select a valid option, and check required boxes. Successful simulation clears answers.
8. Remove a field once with cancellation and once with confirmation.

Actual production screenshots:

- [375px mobile](screenshots/form-375.png)
- [768px tablet](screenshots/form-768.png)
- [1440px desktop](screenshots/form-1440.png)

Failure tests run in isolated contexts and emulate malformed definitions and storage quota failure. Do not corrupt a real saved definition for a demonstration.

The final repository, published SHA, matching CI, and HTTPS deployment are verified separately during batch release. A local screenshot does not establish a working live URL.

## Verified release checkpoint

The public repository, tested application SHA, successful workflow and verified live demonstration are recorded in [the release checkpoint](release.md). Application status is **Implemented**; personal learning remains pending.
