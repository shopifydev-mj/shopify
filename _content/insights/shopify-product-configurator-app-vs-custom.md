---
slug: shopify-product-configurator-app-vs-custom
title: Shopify product configurator app or custom code?
meta_title: Shopify Product Configurator App vs. Custom Code
description: Decide between Shopify variants, an options app and a custom configurator by mapping price, dependencies, quotes and order details.
published: '2026-12-25'
image: images/case-studies/juno-tenders-og.jpg
image_alt: JUNO Tenders storefront for configurable aluminium boats
related:
  - path: case-studies/juno-tenders/
    title: How I built JUNO Tenders’ quote and deposit flow
  - path: case-studies/gordon-thread-painting/
    title: How Gordon Thread Painting previews personalization
  - path: services/shopify-development/
    title: Custom Shopify development
---

Use Shopify variants when a choice needs its own inventory, SKU or price and fits your catalog. An options app is a good starting point when you can describe the extras as a short list. Consider a custom configurator when choices affect each other, a price needs someone’s approval, or the workshop or sales team needs a structured handoff.

## Write down the choices and who needs them

On a sheet, give each option a row. Record what the shopper sees, whether it changes price or stock, what it depends on, and who needs to read the result after purchase. Sort options by how they affect the order:

1. **Stock and fulfillment.** A size or finish with its own SKU should usually stay a variant.
2. **Details that travel with the order.** Engraving text can be a line item property. It can travel with the product without having its own SKU.
3. **Rules and exceptions.** If selecting one accessory rules out another or requires a quote, write those rules down before you select an app.

Shopify currently documents up to three options and 2,048 variants per product. Its [variant and line item guidance](https://help.shopify.com/en/manual/products/variants/add-variants) also explains where custom line item details may be missing, such as a product added via a quick-add button.

## When a standard product page stops being enough

JUNO Tenders sells aluminium boats that buyers can equip with different extras. A selected extra can have a price or require a quote. Someone confirming the order needs the buyer’s choices together, including those that still need a price.

<figure><img src="../../images/case-studies/juno-tenders-builder.webp" width="1600" height="1048" loading="lazy" alt="JUNO Tenders’ Build Your Boat tool showing model and option selection"><figcaption>The JUNO configurator collects a build before the sales team reviews it.</figcaption></figure>

That is where custom development earned its place on [the JUNO build](../../case-studies/juno-tenders/). For a catalog that just needs a fixed engraving field, I would start with an options app or a native product form.

## What to test before you choose

- Can a shopper go back, switch the base model and see which choices still apply?
- Can two differently customized orders for the same product sit in the cart without losing details?
- Do the quote, cart and order display the same set of choices and any price still to be confirmed?
- Can a merchandiser add an option without opening the theme code?
- Can the design handle a 320px phone and keyboard input?

Write a sample order a colleague can fulfill from the details alone. It’s a useful acceptance test before you compare app plans or estimates.
