# Testing the public site

## Commands

Install dependencies with `npm ci`. Run `npm run build` and `npm run lint` for compile and lint checks. For a new machine, run `npx playwright install chromium` once before running `npm run test:e2e`.

## Test layout

Playwright starts the development server on port 3000, or reuses a running local server. The video test sits in `lib/` and can be run with `node --experimental-strip-types --test lib/video.test.mts` on Node.js 22.

## What the checks cover

| Check | Coverage |
| --- | --- |
| Navigation spec | Homepage and mobile menu behavior |
| Accessibility spec | Automated accessibility scan of the homepage |
| Video helper test | Normalizing and removing a YouTube embed |
| Manual release check | Article and topic links, team, sign-in and the changed feature |

## Test data

Use a test Firebase project or a designated test account for actions that write data. Use a published post to check read-only production behavior.

## Coverage gaps

The checked-in browser tests do not cover the full account, commenting or reporting flows. An automated homepage scan cannot check every interaction or establish accessibility compliance. Check keyboard focus, control labels and mobile behavior by hand on the affected pages.

## Source files

[Playwright config](../../playwright.config.ts), [navigation spec](../../e2e/navigation.spec.ts), [accessibility spec](../../e2e/a11y.spec.ts), [video test](../../lib/video.test.mts).
