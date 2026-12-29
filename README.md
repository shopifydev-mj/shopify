# Hey! JSON Shopify portfolio

Run `npm run preview` and open [the local preview](http://127.0.0.1:4173/). The root path matches the `heyjson.dev` deployment. The preview also serves the legacy GitHub Pages path, `/shopify/`.

## Editing the site

- Edit homepage copy and featured work in `scripts/homepage.mjs`.
- Edit the visual design in `css/home.css`, `css/portfolio.css` and `css/case-study.css`. The build copies the homepage styles into `index.html` so it paints faster, so run `npm run build:site` after changing `home.css`, `home-tools.css` or `portfolio.css`. The additional work examples on the homepage come from `_content/home-more-work.html`.
- Edit services, profiles, guides and case studies in the corresponding folders under `_content/`.
- Use `npm run build:site` for homepage, guide and service edits. Use `npm run build` for a complete rebuild of the portfolio pages and case-study images. Commit the generated static output with its source changes.
- To add an Insights article, copy an existing Markdown file, give it a unique slug, include a publication date and link to the most relevant service and case study. The build adds it to the listing, RSS feed and sitemap. Use `status: draft` for articles still being written. If withdrawing an article that already generated a page, remove its old output directory before publication.

## Account connections

The default build uses `https://heyjson.dev` and provides email, WhatsApp and Calendly contact links. These public values can be set in the build environment.

| Variable | When to set it |
| --- | --- |
| `SITE_URL` | Override the default production address for a different deployment. Rebuild all pages to update canonical URLs, the sitemap, the RSS feed and structured data together. |
| `FORMSPREE_URL` | Set this to the verified form endpoint from your Formspree account. The build adds the inquiry form and direct contact links. Test delivery through your own endpoint after setup. |
| `GA4_MEASUREMENT_ID` | Set this to your web stream measurement ID when ready to enable measurement. Analytics hooks distinguish booking interest, outbound contact clicks, case-study clicks and confirmed lead events. |
| `CHAT_ENDPOINT` | Set this to the public HTTPS chat endpoint to enable AI replies for questions outside the FAQ. The FAQ chat works with the default build. |

## Portfolio chat

Edit `js/chat-knowledge.json` to update the assistant’s answers, add a topic or add ways visitors might phrase a question. The static chat and optional AI endpoint both read this file. Entries marked `faq` also appear in the homepage accordion after a build. Test links and answers together when changing an entry.

The default GitHub Pages build replies to known topics as soon as a visitor asks. To enable AI replies for other questions, deploy the Worker with a Cloudflare account and a billed OpenAI API project.

1. The Worker accepts requests from `https://heyjson.dev` and the legacy GitHub Pages origin. Update `ALLOWED_ORIGINS` in `_chat-worker/wrangler.toml` if the site runs on a different host. Confirm the rate-limit namespace ID is unique to this Worker in your Cloudflare account.
2. From the repository root run `npx wrangler@4 deploy --config _chat-worker/wrangler.toml`, then `npx wrangler@4 secret put OPENAI_API_KEY --config _chat-worker/wrangler.toml`. Enter the API key at the prompt. [Cloudflare Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/).
3. Set `CHAT_ENDPOINT` to the deployed Worker URL with `/chat` appended, then run `npm run build` and publish the static output. Try a question outside the FAQ on the deployed site to verify the model response. Redeploy the Worker when the shared answers change.

The Worker uses per-IP rate limiting at each Cloudflare location. Monitor usage in the OpenAI project. The browser sends the current question and previous question to the Worker only when the FAQ matcher needs an AI reply. [Cloudflare rate limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) and [OpenAI Responses API](https://developers.openai.com/api/docs/guides/text).

## Launching heyjson.dev

The release includes `CNAME`, canonical and social URLs for `https://heyjson.dev`, a root `robots.txt`, `sitemap.xml`, the Insights feed, and a branded `404.html`. Run `npm run build` before publishing changes to regenerate the static output. The GitHub Pages project stays the hosting source.

### Connect GitHub Pages and Hostinger

1. Sign in as an administrator for `shopifydev-mj/shopify`. In your GitHub account’s Pages settings, add `heyjson.dev` for verification. In Hostinger’s DNS Zone Editor, add the TXT name and value GitHub supplies, then complete verification in GitHub. Keep the TXT record after GitHub verifies it. [GitHub account Pages](https://github.com/settings/pages) · [Domain verification guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages).
2. Publish this build to the repository’s configured Pages publishing source. In the repository’s Pages settings, confirm the custom domain is `heyjson.dev`. For branch publishing, the prepared `CNAME` belongs at the publishing root. If saving in GitHub creates a `CNAME` commit, include that commit when syncing the release. [Repository Pages settings](https://github.com/shopifydev-mj/shopify/settings/pages).
3. After the repository lists `heyjson.dev`, update the following website records in Hostinger. Replace the existing apex web record and update the existing `www` CNAME in place. Keep the nameservers, verification TXT and any mail records. If Hostinger displays an apex ALIAS in the dashboard, replace that apex web record with the A records below. [Hostinger DNS Zone Editor](https://www.hostinger.com/support/how-to-use-hostingers-dns-zone-editor/) · [GitHub Pages DNS values](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

| Type | Name | Value |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `shopifydev-mj.github.io` |

4. Wait for GitHub’s DNS check and HTTPS certificate to complete, then enable **Enforce HTTPS**. The `.dev` registry requires a valid HTTPS certificate for browsers to load the site. [GitHub Pages HTTPS instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https) · [Google Registry](https://www.registry.google/domains/dev/).

### Verify the launch

1. Check the homepage, a case study, a guide, a missing page, the contact links, and the FAQ chat on desktop and mobile. Confirm `https://www.heyjson.dev/` resolves to `https://heyjson.dev/`. Check the old GitHub Pages homepage and a bookmarked deep link to confirm each lands on its corresponding new URL.
2. Verify the `heyjson.dev` domain property in Google Search Console using the separate TXT record Google provides. Verify the site in Bing Webmaster Tools and submit `https://heyjson.dev/sitemap.xml` in both. Use Google’s URL Inspection on the homepage, services hub and one guide and case study. [Google verification](https://support.google.com/webmasters/answer/9008080) · [Google site move guidance](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes).
3. After HTTPS and redirects work, update your public portfolio link in LinkedIn, the Shopify Partner Directory, and featured profiles. For a Search Console property verified only at the old `/shopify/` path, use the redirects and the new sitemap. The Change of Address tool requires an eligible domain-level source property. [Search Console Change of Address](https://support.google.com/webmasters/answer/9370220).
