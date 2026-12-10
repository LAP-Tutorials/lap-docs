# LAP Docs

[LAP Docs](https://lap.onl) is the public site for LAP articles, videos and community discussions.

## Use the site

- Open [Posts](https://lap.onl/posts) to browse the archive. Use the search button in the header to find a post or follow a topic link to see related posts.
- Open [Team](https://lap.onl/team) to see who contributes to LAP. Choose a team member to see their profile and posts.
- Open a post to read it, watch any embedded video, or share its link. On a video that offers captions, use the YouTube player's **CC** button.
- Open [Account](https://lap.onl/account) to sign in, create an account or reset your password. Use this page to update your profile and handle or manage account deletion.
- Sign in to comment, react to posts and comments, and see notifications. Use a comment's report action to send it for review. Use the translation option when it is available on a comment.
- Read the [Community Guidelines](https://lap.onl/community-guidelines), [Privacy Policy](https://lap.onl/privacy-policy) and [Terms of Service](https://lap.onl/terms-of-service) from the site footer.

LAP staff write and review posts in a separate CMS. Published posts appear here.

## Run the site locally

Install Node.js 22 and npm. From the root of this repository, run:

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To load real articles or test sign-in, ask a maintainer for the approved Firebase web configuration and save it in an untracked `.env.local` file. The [integration guide](docs/codebase/INTEGRATIONS.md) lists the settings the app reads. Use a test account and test project when changing data.

Run `npm run build` to check the production build. See [Testing](docs/codebase/TESTING.md) for the browser tests and what to check by hand.

### Preview the seasonal details

The logo, mission banner, selected buttons and profile accents follow the Ghana
(UTC) calendar automatically: Christmas (December 1–26), New Year (December 27–January 7),
Ghana Independence (March 1–7), and Easter (Good Friday through Easter Monday).
Outside those dates, the standard design is unchanged.

With `npm run dev`, add `?season=christmas`, `?season=new-year`,
`?season=ghana-independence`, `?season=easter`, or `?season=none` to the
homepage or account URL and reload. Production ignores the override. To test the
calendar, run `node --experimental-strip-types --test lib/seasonal-theme.test.mts`.

## Developer guide

1. [Stack and commands](docs/codebase/STACK.md)
2. [Where to find things](docs/codebase/STRUCTURE.md)
3. [How the site works](docs/codebase/ARCHITECTURE.md)
4. [Conventions](docs/codebase/CONVENTIONS.md)
5. [Services and deployment](docs/codebase/INTEGRATIONS.md)
6. [Testing](docs/codebase/TESTING.md)
7. [Maintenance notes](docs/codebase/CONCERNS.md)
