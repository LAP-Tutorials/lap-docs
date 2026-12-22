# LAP Docs

[LAP Docs](https://lap.onl) is the public home for LAP tutorials, videos, and community discussions.

## Find a guide

- Browse [Posts](https://lap.onl/posts), use the search button, or open a topic to find related guides.
- Open a post to read it, watch its video if it has one, or share the link.
- Visit [Team](https://lap.onl/team) to see who contributes and find their posts.

## How the site works

The LAP team writes and publishes guides. Published guides appear in Posts and under their topics. You don’t need an account to read them. Sign in from [Account](https://lap.onl/account) to comment, react, or see your notifications.

Install Node.js 22 and npm. From the root of this repository, run:

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To load real articles or test sign-in, ask a maintainer for the approved Firebase web configuration and save it in an untracked `.env.local` file. Use a test account and test project when changing data.

Run `npm run build` to check the production build and `npm run test:e2e` to run the browser tests.

### Preview the seasonal details

The header logo, footer logo, homepage subscribe card logo, staff badges, and browser tab icon follow the Ghana (UTC) calendar automatically across Ghanaian national celebrations (`ghana-independence`, `constitution-day`, `workers-day`, `africa-day`, `republic-day`, `founders-day`, `nkrumah-day`, `farmers-day`) and global cultural and religious festivities (`new-year`, `lunar-new-year`, `valentines`, `womens-day`, `holi`, `eid-al-fitr`, `easter`, `earth-day`, `eid-al-adha`, `mid-autumn`, `halloween`, `diwali`, `hanukkah`, `christmas`).

With `npm run dev`, add `?season=<slug>` (for example `?season=christmas`, `?season=ghana-independence`, `?season=eid-al-fitr`, `?season=farmers-day`, or `?season=none`) to the homepage or account URL and reload. Production ignores the override. To test the calendar, run `node --experimental-strip-types --test lib/seasonal-theme.test.mts`.

## Developer guide

The maintainers' guides are in the private LAP CMS repository.
