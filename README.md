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

The header logo, footer logo, homepage subscribe card logo, staff badges, and homepage wordmark follow the Ghana (UTC) calendar automatically across Ghanaian national celebrations (`ghana-independence`, `constitution-day`, `workers-day`, `africa-day`, `republic-day`, `founders-day`, `nkrumah-day`, `farmers-day`) and global cultural and religious festivities (`new-year`, `lunar-new-year`, `valentines`, `womens-day`, `holi`, `eid-al-fitr`, `easter`, `earth-day`, `eid-al-adha`, `mid-autumn`, `halloween`, `diwali`, `hanukkah`, `christmas`).

With `npm run dev`, add `?season=<slug>` (for example `?season=christmas`, `?season=ghana-independence`, `?season=eid-al-fitr`, `?season=farmers-day`, or `?season=none`) to the homepage or account URL and reload. Production ignores the override. To test the calendar, run `node --experimental-strip-types --test lib/seasonal-theme.test.mts`.

## Developer guide

1. [Stack and commands](docs/codebase/STACK.md)
2. [Where to find things](docs/codebase/STRUCTURE.md)
3. [How the site works](docs/codebase/ARCHITECTURE.md)
4. [Conventions](docs/codebase/CONVENTIONS.md)
5. [Services and deployment](docs/codebase/INTEGRATIONS.md)
6. [Testing](docs/codebase/TESTING.md)
7. [Maintenance notes](docs/codebase/CONCERNS.md)
