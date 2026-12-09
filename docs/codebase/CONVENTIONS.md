# Conventions

## Names

Keep route names aligned with reader-facing URLs. Choose descriptive component names and use an existing shared control when it fits.

## Formatting and linting

Follow the surrounding TypeScript and CSS. Run `npm run lint` before submitting an application change. Prefer shared styles and accessible controls for common interactions.

## Imports and modules

Use the existing `@/` import alias for root-relative imports. Keep browser-only interactions in client components and follow the existing separation between page code and shared data helpers.

## Errors and logs

Tell readers what they can do if an action fails. Keep credentials and private account details out of logs, screenshots and issue reports.

## Tests

Place Playwright tests with the existing `e2e/` specs. The video helper test lives next to the helper and uses Node's test runner. Test a changed screen at a narrow width too.

## Source files

[TypeScript config](../../tsconfig.json), [header](../../components/Header.tsx), [shared button](../../components/ui/button.tsx), [navigation tests](../../e2e/navigation.spec.ts).
