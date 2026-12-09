# Maintenance notes

## Check these first

1. **Release compatibility.** Public pages and the CMS share a content model. Coordinate changes to article fields, links, and publishing behavior across the two repos.
2. **Account and community changes.** Check sign-in and the affected action with an approved test account. Public browsing alone does not exercise these flows.
3. **Publishing delay.** Allow the public cache to refresh when checking a new or updated article.

## Technical debt

The browser suite covers a small set of routes. Add focused coverage the next time a change needs to protect sign-in, comments, reports or post rendering from a regression.

## Security

Browser configuration is public. Firebase access controls govern what readers and staff can access. Use the private maintainer guide for credential changes and backend administration.

## Performance

For slow pages, record the URL, device and whether the problem happens on a fresh load or after opening other pages. Keep an eye on image sizes, article rendering and requests to external services.

## Changes that need extra care

Verify redirects, sitemap links and shared metadata when a route changes. Check both the article and the listing when editing how posts are rendered or linked.

## [ASK USER] Open decision

[ASK USER] If production smoke checks need to be automated later, which Firebase test project and non-staff account should they use?

## Source files

[Content loader](../../lib/content.ts), [SEO helpers](../../lib/seo.ts), [sitemap](../../app/sitemap.ts), [Netlify redirects](../../netlify.toml), [existing browser tests](../../e2e).
