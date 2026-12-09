# Where to find things

## Top-level folders

| Path | Contents |
| --- | --- |
| `app/` | Pages, layouts, styles, sitemap and server routes |
| `components/` | Navigation, article display, comments, notifications and shared controls |
| `context/` and `hooks/` | Shared state and browser behavior |
| `data/` | Navigation data |
| `lib/` | Firebase setup, content loading, URLs, Markdown and other shared helpers |
| `public/` | Static assets |
| `e2e/` | Playwright specs |

## Entry points

Start at `app/layout.tsx` for the shared page frame and `app/page.tsx` for the homepage. The `app/posts`, `app/topics`, `app/team` and `app/account` folders match the URLs readers visit. The policy pages also live in `app/`.

## Module boundaries

Pages decide which data and UI to show. Reusable display and interaction belong in `components/`. Shared data access, parsing and link logic belong in `lib/`.

## Organization

Next.js uses `page.tsx` for a page, `layout.tsx` for a shared layout, and square brackets in a folder name for a variable part of the URL. Components are usually named for the part of the page they render.

## Source files

[Root layout](../../app/layout.tsx), [homepage](../../app/page.tsx), [header](../../components/Header.tsx), [content loader](../../lib/content.ts), [sitemap](../../app/sitemap.ts).
