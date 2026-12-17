---
status: published
slug: gordon-thread-painting
client: Gordon Thread Painting
url: https://gordonthreadpainting.com/
category: Redesign & Buildout
industry: Handcrafted art and personalised gifts
services: [Site audit, Store redesign, Custom Shopify development, Product customizer]
year: 2025
author: Mark Jason Nastor
published: 2026-12-15
updated: 2026-12-17
image: images/website/project/gordon.jpg
image_alt: "Gordon Thread Painting homepage on Shopify, showing framed embroidered thread art"
image_caption: "The Gordon Thread Painting store."
accent: "thousands of designs"
meta_title: "Shopify Product Customizer Case Study | Gordon Thread Painting"
meta_description: "How I built a Shopify customizer for framed embroidery: design, words, frame, size and layout with a live preview, and orders the workshop can follow."
card_line: "A custom-coded customizer for framed embroidery: pick a design, add your words, choose the frame, see it live."
related: [juno-tenders, full2mastii, milouie]
review:
  quote: "Mark was handed a serious challenge with our website brief. A fully customised product, Framed Embroidery Thread Painting. Combining a design index with ultimately thousands of designs, a vast selection of quotes, bible verse and proverbs, the function to add custom text and dates, multiple frame types, multiple frame sizes, multiple layout options. He made it work. Truly an awesome job."
  name: Gordon Thread Painting
  source: Shopify Partners review, 5/5
---

# A Shopify customizer for embroidery with thousands of designs

Gordon Thread Painting makes framed embroidery, each piece personalised by the customer. In 2025 I audited the store, redesigned it and wrote the customizer: choose a design, add a verse or your own words, pick the frame, size and layout, and watch the piece take shape.

This page explains why a normal product page couldn't do it, how the order reaches the workshop, and what to plan if your product is made to order too.

## The problem: every piece is the only one

The owner's brief had five parts:

- a design index that would grow to thousands of designs
- a library of quotes, Bible verses and proverbs
- the customer's own text and dates
- several frame types and sizes
- several layouts

Shopify products are built from variants, and a product can have 2,048 of them across three options. Now try some modest numbers: 1,000 designs in 3 frames, 3 sizes and 3 layouts is already **27,000 combinations**, before anyone has typed a word. Text can't be a variant at all.

So only the parts that can be listed are listed, and the rest is collected on the page and attached to the order.

## What the customer decides, in order

| Step | Choice | Kind of choice |
|---|---|---|
| Design | One from the design index | Pick from thousands |
| Words | A quote, verse or proverb, or their own text and dates | Pick or type |
| Frame | Frame type, then size | Pick from a few |
| Layout | How the design and the words sit together | Pick from a few |

The order matters. The design is the reason someone came, so it's first. The layout is last, because it only means something once there's a design and some words to arrange.

A live preview updates with each step. Without it, the customer would be paying for a list of options and hoping.

## The hard part: the order itself

The preview looks like the difficult bit. The ordering was harder.

A stocked product has a code, and the workshop picks it off a shelf. A custom embroidery has no code. If the customer chooses a design, types a name and a date, and picks a frame, then every one of those has to survive the cart, the checkout and the payment, and reach the person doing the stitching.

Each choice is saved with the order as a **line item property**, which is Shopify's way of attaching details to one item. They appear on the order in the admin and on the packing slip. Nobody copies anything from an email, so nothing gets copied wrong.

I wrote it as custom code. An options app can collect fields, but a growing design index, a verse library and a live preview had to work as one thing.

## Where made-to-order products go wrong

With a normal product, a mistake costs a return. Here it costs a piece nobody else can buy.

- **The words.** A misspelt name gets stitched exactly as typed.
- **The combination.** A long Bible verse may not suit a small frame.
- **The handover.** If the details are split between a note and an email, something gets missed.

The line item properties take care of the third. The preview catches most of the second, because the customer can see it. The first is still down to the person typing, and it's what I'd work on next.

## If your product is made to order

1. **Sort your options into lists and free text.** Only short lists can be variants.
2. **Put the choices in the order people think of them.** The reason they came goes first.
3. **Decide what the workshop needs to see.** Design the order slip before the product page.
4. **Place a test order and make it.** From the packing slip alone. Whatever you have to ask about is missing.
5. **Show the piece before payment.** Even a simple preview saves arguments later.

For a made-to-order product with a price on each option, see the [JUNO Tenders boat configurator](../juno-tenders/). For a much smaller choice, [Full2Mastii's language picker](../full2mastii/) may be all you need.

## What I'd improve next

My recommendations, not finished work.

1. **A spelling step before the cart.** The name and dates alone, in large type, with a box to tick: "I've checked this."
2. **Search in the design index.** By occasion, such as weddings or memorials. With thousands of designs, scrolling won't do.
3. **The making time next to the price.** Gifts have a date. People need to know before they order.
4. **A link to share the preview.** Gifts are often decided by two people.

## In the client's words

> "Mark was handed a serious challenge with our website brief … He made it work. Truly an awesome job."
>
> Gordon Thread Painting, Shopify Partners review (5/5)

## Questions store owners ask

**Can Shopify sell a product with thousands of options?**
Yes, but not through variants alone, which stop at 2,048 for each product. The choices are collected on the product page and attached to the order as line item properties, with custom code or a product options app.

**Can customers see a preview of a personalised product on Shopify?**
Yes. A preview can redraw the product as the customer changes the design, text or frame. Shopify themes don't include one, so it takes custom code or an app.

**How do I cut down on mistakes with personalised orders?**
Show exactly what will be made before payment, and ask the customer to confirm the text. Most errors are typos they didn't notice.

## Where this comes from

The list of features comes from the project and from the client's public review. The 27,000 figure is an example to show the scale, not a count of the store's designs. The store wasn't open to the public on 17 December 2026, so there are no live prices here and the picture above is from the project.

---

<!--
ANSWERED: line item properties yes · live preview yes · audit/redesign yes · 2025 · custom coded · trickiest part: ordering custom embroidery · OK to name yes
-->
