---
slug: shopify-mobile-speed-audit
title: A repeatable Shopify mobile speed audit
meta_title: Shopify Mobile Speed Audit | A Storefront Checklist
description: Run a Shopify speed audit across home, collection and product templates and check that the buying flow still works after each fix.
published: '2026-12-25'
image: images/case-studies/roam-socks-og.jpg
image_alt: ROAM Socks storefront maintained by Mark Jason Nastor
related:
  - path: case-studies/roam-socks/
    title: The maintenance routine behind ROAM Socks
  - path: services/shopify-speed-optimization/
    title: Shopify speed optimization services
---

Start with a homepage, a collection page and a product page that gets real traffic. Measure all three before making changes. Each template has different work to do, so a single homepage score can miss the delay shoppers see while filtering a collection or selecting a size.

## Make a baseline you can compare

Record the page URL, theme version and test settings. Run multiple mobile lab tests under the same settings and keep the median. If PageSpeed Insights shows field data, note whether it represents the tested URL or the whole origin. [Google’s Web Vitals guide](https://web.dev/articles/vitals) explains how the lab and field measures differ.

Check what the shopper sees while the page loads. Is the main product image late? Does a review widget move the buy button? Can you open the cart promptly after picking a variant? Those details give you something to reproduce and fix.

## Find the source of the delay

1. **Product imagery and video.** Check which asset becomes the Largest Contentful Paint element. Give that asset suitable dimensions and load it promptly. Use responsive image sizes and defer galleries below the fold where it makes sense.
2. **Apps and tracking.** Inventory which scripts load on which templates. Before removing app code, confirm whether the app also handles subscriptions, consent or another part of checkout.
3. **Layout shifts.** Reserve space for the places that change size as content loads, such as promotional banners and embedded reviews.
4. **Slow interactions.** Use DevTools to reproduce a slow variant selector, filter or cart drawer. Check for repeated requests or heavy work on each click.

My [ROAM Socks case study](../../case-studies/roam-socks/) includes the checks I use around a sale. It also covers a recurring problem on maintained stores: code left behind in the theme after an app has been removed.

## Rerun the buying path

Use a preview theme when you can. Test switching variants, adding and removing an item, reaching checkout and completing the merchant’s tracking checks. Then rerun the same lab tests on the published version. Keep a brief log with the old and new medians, what changed and any remaining dependency. That log makes the next audit faster and puts the score in context.
