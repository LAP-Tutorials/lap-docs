# How the public site works

## Application style

Next.js builds the site from a shared layout, page routes and interactive React components. The public site shares a Firebase project with the editors' CMS.

## From an editor to a reader

1. An editor publishes an article in the CMS.
2. The public site reads published content from Firebase and uses it on the home, post, topic and team pages.
3. The site renders the article body and any media. Search, sign-in, comments, reactions and notifications respond to reader actions in the browser.

## Responsibilities

| Part | What it does |
| --- | --- |
| Pages under `app/` | Choose page content and metadata |
| `lib/content.ts` | Load published content and build the data the pages need |
| `components/ArticleContent.tsx` | Render article body and media |
| Firebase and the account interface | Handle sign-in and account-related actions |
| `app/sitemap.ts` and `lib/seo.ts` | Help search engines find and describe public pages |

## Common patterns

The site uses shared content helpers across page routes. Server-rendered pages can reuse cached publishing data, while interactive sections update as a reader uses them.

## What can go wrong

A freshly published update can take a few minutes to appear because the public site caches content. A third-party video, translation or account feature can be affected by that provider's availability. If a post seems missing, check its direct link and the public listing after the cache refreshes.

## Source files

[Content loader](../../lib/content.ts), [post listing](../../app/posts/page.tsx), [article renderer](../../components/ArticleContent.tsx), [comments](../../components/CommentsSection.tsx), [search metadata](../../lib/seo.ts).
