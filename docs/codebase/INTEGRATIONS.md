# Services and deployment

## Services

| Service | Role |
| --- | --- |
| Netlify | Builds and serves the public site at `lap.onl` |
| Firebase | Provides published content, sign-in and community features |
| YouTube | Plays videos embedded in articles |
| Google Analytics | Measures usage when configured |
| IndexNow | Can notify participating search engines about site changes |

## Data

Firebase supplies site content and account data. Article images can link to Cloud Storage. The private CMS repo holds the instructions for administering Firebase and deploying backend changes.

## Local configuration

Ask a maintainer for the approved Firebase web configuration. Put the following values in `.env.local`:

- `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_APP_ID`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` and `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` identify the web app and its services.
- `NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY` sets up App Check for the web app. Use a maintainer-approved test setup for local work.
- `NEXT_PUBLIC_MEASURING_ID` is the public site's Google Analytics measurement ID. Analytics is optional for local browsing.

The `NEXT_PUBLIC_` settings are visible in the browser. Keep server credentials in approved secret storage. For a sign-in domain change, ask a maintainer to check both the app configuration and the provider settings.

## Deployment and recovery

Run **Deploy to Netlify** in the public repository's **Actions** tab for a public-site release. After it finishes, open `lap.onl` and check the homepage, a published article and account navigation. For a CMS release, use the private CMS repository's Firebase workflow.

## Where to check failures

Start with the GitHub Actions run and the Netlify deploy log for builds. For a reader-facing issue, record the URL, time and visible error. For a provider error, ask the Firebase project maintainer to check the relevant service.

## Source files

[Netlify workflow](../../.github/workflows/deploy-to-netlify.yml), [Netlify config](../../netlify.toml), [Firebase web setup](../../lib/firebase.ts), [layout and analytics setup](../../app/layout.tsx), [IndexNow route](../../app/api/indexnow/route.ts).
