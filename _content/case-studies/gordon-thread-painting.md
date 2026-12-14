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
updated: 2026-12-15
image: images/website/project/gordon.jpg
image_alt: "Gordon Thread Painting homepage on Shopify, showing framed embroidered thread art"
image_caption: "The Gordon Thread Painting store."
accent: "framed thread art"
meta_title: "Shopify Product Customizer for Framed Thread Art | Gordon Thread Painting Case Study"
meta_description: "How I audited, redesigned and built a Shopify product customizer with live preview for Gordon Thread Painting: thousands of designs, Bible verses, custom text, frames, sizes and layouts."
card_line: "A product customizer with live preview for made-to-order thread art: pick a design, add your words, choose the frame."
review:
  quote: "Mark was handed a serious challenge with our website brief. A fully customised product, Framed Embroidery Thread Painting. Combining a design index with ultimately thousands of designs, a vast selection of quotes, bible verse and proverbs, the function to add custom text and dates, multiple frame types, multiple frame sizes, multiple layout options. He made it work. Truly an awesome job."
  name: Gordon Thread Painting
  source: Shopify Partners review, 5/5
---

# A Shopify product customizer for framed thread art

Gordon Thread Painting sells framed embroidery thread paintings, each one personalised by the customer. In 2025 I audited their store, redesigned it, and built the product customizer that makes the personalisation possible. A customer picks a design from an index of thousands, adds a quote, Bible verse or proverb, adds their own text and dates, chooses the frame type, size and layout, and sees a live preview of the finished piece as they go.

## The brief

Every piece Gordon sells is made to order, so the product page had to work like an order form for one-of-a-kind artwork. The owner listed what it needed to handle:

- a design index that would grow to thousands of designs
- a large library of quotes, Bible verses and proverbs
- custom text and dates written by the customer
- several frame types and frame sizes
- several layout options

Each of those choices multiplies the others. A standard Shopify product with variants can't cover that many combinations, so the options had to be handled outside the normal variant setup while still reaching the order correctly.

## Audit first, then the redesign

Before building anything I went through the existing store page by page. The redesign came out of that audit, with the artwork given the space and the product page built around the customizer rather than squeezed in under a standard theme layout.

<!-- OPTIONAL: one or two things the audit found (e.g. "product photos were cropped on mobile", "the design index had no search"). One real finding makes this section much stronger. -->

## What I built

The customizer walks the customer through the piece in the order they'd think about it:

1. **Design.** Browse the design index and pick one.
2. **Words.** Choose a quote, Bible verse or proverb, or write their own text, and add dates.
3. **Frame.** Choose the frame type and the frame size.
4. **Layout.** Choose how the design and text sit together.

A live preview updates with every choice, so the customer sees the piece take shape before they pay instead of picturing it from a list of options.

Every choice is saved with the order as line item properties. They show up on the order in Shopify admin and on the packing slip, so the workshop knows exactly what to make without anyone retyping them.

## Where a product like this goes wrong

With a normal product, a mistake costs a return. With a personalised one, it costs a piece that can't be sold to anyone else. Most of the risk sits in three places:

- **The words.** A misspelt name or the wrong wedding date gets stitched exactly as typed.
- **The combination.** Some layouts suit a long Bible verse and some don't. A customer can pick a pairing that won't look right in the size they chose.
- **The handover.** The workshop needs every choice in one clear place. If it's split across notes and emails, something gets missed.

The line item properties take care of the handover, and the live preview catches most bad combinations because the customer can see them. Typos are the one that's left, and that's where I'd take it next.

## What I'd improve next

These are my recommendations for the store, not work that's been done yet.

1. Add a proof step before "Add to cart" that shows the customer's text and dates on their own, in large type, with a checkbox: "I've checked the spelling and dates." A preview shows the layout well, but small text in a preview is easy to skim past.
2. Let customers filter the design index by occasion (wedding, new baby, memorial, faith) and search the verse library by book or keyword. With thousands of designs, browsing alone gets tiring fast.
3. Show the making time on the product page, next to the price. Customers buying a gift for a date need to know before they order, not after.
4. Give each finished design a link the customer can share. Gifts are often a joint decision, and a link lets someone check the preview with family before they pay.

## In the client's words

> "Mark was handed a serious challenge with our website brief … He made it work. Truly an awesome job."
>
> Gordon Thread Painting, Shopify Partners review (5/5)

## Questions store owners ask

**Can Shopify sell a product with thousands of options?**
Yes, but not through variants alone. Shopify variants are meant for a limited set of fixed options like size and colour. For thousands of designs plus free text, the choices are collected on the product page and attached to the order as line item properties, either with custom code or a product options app.

**Can customers see a preview of a personalised product on Shopify?**
Yes. A live preview can redraw the product as the customer changes the design, text or frame. It needs custom code or an app, since Shopify themes don't include one by default.

**How do I cut down on mistakes with personalised orders?**
Show the customer exactly what will be made before they pay, and ask them to confirm the text. Most errors in personalised orders are typos the customer didn't notice, not production mistakes.

---

<!--
ANSWERED: line item properties yes · live preview yes · audit/redesign yes · 2025 · OK to name yes
STILL OPEN (optional):
- One thing the audit found: ____
- One tricky problem you solved: ____
- Was the customizer custom code or an app? ____
-->
