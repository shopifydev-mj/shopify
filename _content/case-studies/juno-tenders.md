---
status: published
slug: juno-tenders
client: JUNO Tenders
url: https://junotenders.com/
category: Development & Maintenance
industry: Aluminium yacht tenders and boats
services: [Custom "Build Your Boat" configurator, Down payment system, Store redesign, Ongoing maintenance, Technical support, Performance optimization, Bug fixes, Development planning]
year: 2026 to present
author: Mark Jason Nastor
published: 2026-12-17
updated: 2026-12-17
image: _content/case-studies/images/juno-tenders.png
image_alt: "JUNO Tenders homepage on Shopify, showing an aluminium yacht tender on the water"
image_caption: "The JUNO Tenders store. \"Build Yours\" in the menu opens the boat builder."
accent: "a million possible builds"
meta_title: "Shopify Product Configurator Case Study | JUNO Tenders"
meta_description: "How I built a Shopify configurator for JUNO Tenders: 7 boats from CAD 9,644 to CAD 161,908, a running price, and quote requests that carry the full build."
card_line: "A custom-coded boat builder: 7 models, a running price, and one boat with over a million possible builds."
related: [gordon-thread-painting, homestead-supplier, dna-packaging]
---

# A Shopify configurator for boats with a million possible builds

JUNO Tenders, formerly Fish Whistle, builds aluminium boats to order, from a CAD 9,644 tender to a CAD 161,908 Storm. Since 2026 I've redesigned their Shopify store, built the custom "Build Your Boat" tool and the down payment system, and looked after the site.

This page shows how the builder works, with real prices from the live store, and what to copy if you sell something customers configure.

## The problem: Shopify variants run out

Shopify allows three options and 2,048 variants per product. That covers a T-shirt. It doesn't cover a boat.

Take the Force 14.5. It has two fuel tanks to choose from and 19 other extras: decking, bow rails, a windshield, a boarding ladder and so on. Even if each extra is only a yes or no, that's 1,048,576 possible builds of one boat.

So the options can't be variants. They have to be collected by a separate tool that knows what fits each boat, adds up the price, and hands the result to the team in one piece. I wrote it as custom code rather than using an app.

## What the builder handles

| Model | Starts at (CAD) | Choices offered |
|---|---|---|
| Storm 19.5 | 161,908.60 | 2 |
| SOLE 20 | 49,768.60 | 1 |
| Force 14.5 | 30,513.00 | 21 |
| Force 12.5 | 26,388.60 | 21 |
| Gale 16 | 18,893.00 | 14 |
| Gale 10.5 | 11,193.00 | 14 |
| Gale 8.5 | 9,644.60 | 14 |

The list is different for each boat, because not everything fits everything. The buyer only sees what works with the model they picked.

## One build, step by step

![The JUNO boat builder with a Force 14.5 narrow hull selected and an estimated price of CAD 32,263](juno-tenders-builder.png "The live builder with one upgrade added to a Force 14.5.")

A buyer picks the Force 14.5 at CAD 30,513 and adds the narrow hull for CAD 1,750. Three things happen at once:

- **The price moves to CAD 32,263,** with the base boat and the upgrades on separate lines, so the buyer can see where the number comes from.
- **The boat is renamed "Force 14.5 — Narrow beam"** in the summary.
- **The fuel tank changes to the one made for the narrow hull.** Nobody has to remember that the standard tank is a different part.

## The hard part: options with no price

![The JUNO boat builder showing a vinyl wrap marked as quoted separately and left out of the CAD 49,768.60 subtotal](juno-tenders-quoted.png "A vinyl wrap has no fixed price, so the builder says so and leaves it out of the subtotal.")

A vinyl wrap depends on the colour and the design, so nobody can price it in advance. There were two easy ways to get this wrong: hide the option, or add it at zero and surprise the buyer later.

The builder does neither. The wrap can be selected, the total changes its name to "Estimated priced subtotal", and a line under it says the wrap is quoted separately.

Changing boats is handled the same way. The old choices are cleared, and a message says so, because a part for a Force may not fit a Gale.

## How the order reaches JUNO

The builder ends with a quote request that carries the whole configuration: the model, every option and anything that still needs a price. The buyer doesn't retype it and JUNO doesn't have to ask.

Because nobody pays CAD 30,000 for a boat through a normal checkout, there's also a down payment system, so a buyer can commit to a build without paying the full amount online. The builder and the down payment were the two trickiest parts of the project.

## If you sell something customers configure

Check these before you pay for an app or a developer:

1. **Multiply your options.** If the result is over 2,048, or you have more than three kinds of choice, variants won't work.
2. **List what doesn't fit together.** These rules are most of the work. Write them down first.
3. **Mark what can't be priced upfront.** Show it as "quoted separately". Don't leave it out of the page or out of the conversation.
4. **Decide how it ends.** Use "add to cart" when the price is final, and a quote request when a person has to confirm it.
5. **Follow one order to the workshop.** If someone has to retype the choices, mistakes will get in.

Two related projects: a [Shopify customizer for framed embroidery](../gordon-thread-painting/), with a live preview, and [add-on pricing for sheds and garages](../homestead-supplier/).

## What I'd improve next

My recommendations, not finished work.

1. **A shareable build link.** A tender is often chosen by the owner, the captain and the crew together. A link that reopens the exact build lets them review it without starting over.
2. **Compare models side by side.** Length, capacity, weight and engine range in one table answers "which model do I need?" before the buyer starts.
3. **Lead time next to the total.** For a boat built to order, "ready in about X weeks" matters as much as the price.

## Questions store owners ask

**How many variants can a Shopify product have?**
Up to 2,048 variants across three options, on every plan. The limit was 100 until October 2025. Products with more kinds of choice need a product options app or a custom configurator.

**Should I use an app or custom code for a product configurator?**
Use an app if your options are simple add-ons with fixed prices. Custom code makes sense when options depend on each other, some prices need a quote, or the result has to reach your team in a specific format.

**Should an expensive product end with "add to cart" or "request a quote"?**
If the price is final, add to cart. If someone has to confirm the details, ask for a quote and send the full configuration with it, so the first reply can be a price instead of more questions.

## Where these figures come from

Prices, models and options were read from the public builder at junotenders.com on 17 December 2026 and may have changed since.

---

<!--
ANSWERED: since 2026, still working together · redesign yes · builder is custom code · down payment system yes · former name Fish Whistle OK to mention · OK to name yes
Note: the live builder ends in a quote request; no add to cart was found on it on 2026-12-17.
-->
