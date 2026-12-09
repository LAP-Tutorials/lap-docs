# Stack and commands

## Runtime

LAP Docs uses the Next.js App Router, React and TypeScript. The Netlify deployment workflow runs on Node.js 22. Use that version for local development and CI.

## Production dependencies

Firebase supplies published content, account sign-in and community features. Tailwind CSS and the shared UI components style the site. The app renders article Markdown and embeds YouTube videos when a post provides them.

## Development tools

npm installs from `package-lock.json`. TypeScript is configured in strict mode. ESLint checks source code, and Playwright runs browser tests.

## Commands

| Command | What it does |
| --- | --- |
| `npm ci` | Install the versions in the lockfile |
| `npm run dev` | Start the local development site |
| `npm run build` | Compile the production app and run build checks |
| `npm start` | Serve the local production build |
| `npm run lint` | Run the Next.js lint check |
| `npm run test:e2e` | Run the browser tests |

## Configuration

Use `.env.local` for local settings. See [Services and deployment](INTEGRATIONS.md) for the Firebase web settings and which ones the app reads.

## Source files

[package.json](../../package.json), [tsconfig.json](../../tsconfig.json), [Playwright config](../../playwright.config.ts), [Netlify workflow](../../.github/workflows/deploy-to-netlify.yml).
