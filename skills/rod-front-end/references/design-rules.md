# Design rules

The complete course rules with their numbers, plus notes where a modern or accessibility requirement changes how to apply one. Those notes are marked **Note**.

Contents: [Flat design](#flat-design) | [Typography](#typography) | [Color](#color) | [Images](#images) | [Icons](#icons) | [Spacing and layout](#spacing-and-layout) | [User experience](#user-experience) | [Inspiration](#inspiration) | [Conversion](#conversion) | [Writing details](#writing-details)

## Flat design

Remove shadows, gradients, textures and fake materials until a two-dimensional design is left. What replaces them is type, color and space. Compare a login form drawn as a leather badge with one that has two fields and a solid button: the second is clearer and faster to build.

**Note:** flat must not mean ambiguous. Buttons still need to look like buttons (solid fill, padding), links in text stay underlined, and the focus ring stays.

## Typography

Typography arranges type so that written language is readable and beautiful.

| Rule | Good | Bad |
|---|---|---|
| 1. Body text 15-25px | 22px | 14px, 30px |
| 2. Really big headlines | 60px with a 32px subtitle, or 90px | Headline barely larger than the body |
| 3. Line spacing 120-150% | 150% | 100%, 200% |
| 4. 45-90 characters per line | 78 | 36, 141 |
| 5. Good fonts | See below | Decorative or system-default looking fonts |

The bigger the headline, the lighter the weight should be. Big text already has presence, so bold makes it heavy.

**Sans-serif** is neutral, clean, simple and suits modern websites: Open Sans, Lato, Raleway, Montserrat, PT Sans.
**Serif** suits traditional purposes, storytelling and long reading: Cardo, Merriweather, PT Serif. Use it only when the content calls for it.

Choosing a font:
1. Choose one that reflects the look and feel the site should have.
2. Decide between sans-serif and serif.
3. Use a good font.
4. Use only that typeface. Change size and weight for variety.

**Note:** on a 375px phone, 18px text gives fewer than 45 characters per line, so the theme uses 16px there, which gives about 45. Smaller phones go a little under, and that is better than shrinking the text. Short blurbs in narrow columns may go under 45; long paragraphs may not.
**Note:** PT Sans, PT Serif and Cardo have no light weight, so their headlines use regular.

## Color

1. **One base color.** Build the palette from it: a darker shade, a lighter tint, a dark grey and a light grey.
2. **Use a tool for more colors** (Adobe Color, Paletton). Do not guess. Even then, one color dominates.
3. **Use color to draw attention.** A grey page with one colored button tells people where to click. If everything is colored, nothing stands out.
4. **Never use black**, except as a dark-mode surface. Use a very dark version of a color. The theme uses Midnight Blue `#2c3e50`.
5. **Choose wisely.** Colors carry meaning.

Common associations (they vary by culture, so check for the audience): red is energy, danger, sale. Orange is friendly and active. Yellow is optimism and warning. Green is nature, money, success. Blue is trust and calm. Purple is luxury and creativity. Pink is playful and soft. Brown is earthy and reliable.

### The flat palette

"White" and "Ink" are the contrast of white or `#2c3e50` text on the color. Text needs 4.5:1, or 3:1 from 24px up. The theme works out the button color itself.

| Color | Hex | White | Ink | Button the theme makes |
|---|---|---|---|---|
| Turquoise | `#1abc9c` | 2.4 | 4.6 | base color, dark text |
| Green Sea | `#16a085` | 3.3 | 3.4 | darker shade, white text |
| Emerald | `#2ecc71` | 2.1 | 5.2 | base color, dark text |
| Nephritis | `#27ae60` | 2.9 | 3.8 | darker shade, white text |
| Peter River | `#3498db` | 3.2 | 3.5 | darker shade, white text |
| Belize Hole | `#2980b9` | 4.3 | 2.6 | darker shade, white text |
| Amethyst | `#9b59b6` | 4.7 | 2.4 | base color, white text |
| Wisteria | `#8e44ad` | 5.9 | 1.9 | base color, white text |
| Wet Asphalt | `#34495e` | 9.3 | 1.2 | base color, white text |
| Midnight Blue | `#2c3e50` | 11.0 | 1.0 | base color, white text |
| Sun Flower | `#f1c40f` | 1.7 | 6.6 | base color, dark text |
| Orange | `#f39c12` | 2.2 | 5.0 | base color, dark text |
| Carrot | `#e67e22` | 2.9 | 3.9 | darker shade, white text |
| Pumpkin | `#d35400` | 4.2 | 2.6 | darker shade, white text |
| Alizarin | `#e74c3c` | 3.8 | 2.9 | darker shade, white text |
| Pomegranate | `#c0392b` | 5.4 | 2.0 | base color, white text |

Neutrals, for backgrounds and borders and not as a base color: Clouds `#ecf0f1`, Silver `#bdc3c7`, Concrete `#95a5a6`, Asbestos `#7f8c8d`.

`var(--rod-base)` is the exact base color, for large shapes and decoration. `var(--rod-strong)` is the readable shade, for links, icons and colored text. In the Tailwind theme these are `bg-rod-base` and `text-rod-strong`.

**Note:** never signal something by color alone. Pair red with the word "Error" or an icon. Status colors (Bootstrap's `success`, `warning` and `danger`, or `rod-danger` in Tailwind) are for status messages and do not count as extra brand colors.

## Images

Text on a photo is unreadable unless something is done about it. Choose by photo:

| Treatment | Use when | `treatment=` |
|---|---|---|
| 1. Text directly on the image | The photo is calm and dark where the text sits | `text` |
| 2. Overlay | Default. A dark or brand-colored layer over the photo | `overlay`, `brand` |
| 3. Text in a box | The photo is busy or must keep its real colors | `box` |
| 4. Blur | The photo is only there for mood | `blur` |
| 5. Floor fade | The photo is the star and the text can sit at the bottom | `fade` |

The theme's overlay, brand, blur and fade styles keep white text at 4.5:1 even over a white photo. With `text`, check the contrast by eye at every width, because the crop changes.

Pick photos that show the real product, place or people. Generic stock handshakes say nothing. Compress them (Squoosh), serve WebP or AVIF, and aim for under 300 KB for a hero.

## Icons

1. Use icons to list features, or the steps a user follows to reach a goal.
2. Use icons for actions and links. They must be recognizable, and labelled when there is room.
3. Icons do not take center stage. They support the text next to them.
4. Use icon fonts whenever possible. They are vectors, so they stay sharp at any size and take the text color. In React, SVG icons such as Lucide do the same.

**Note:** decorative icons get `aria-hidden="true"`. A button with only an icon needs `aria-label`. Use one icon set per site.

## Spacing and layout

**Use whitespace**
- Between elements.
- Between groups of elements.
- Between the sections of the website.
- But do not exaggerate.

Whitespace describes the invisible relationships between elements: close means related, far means separate. So each level gets clearly more space than the one inside it. In the theme: 16-24px inside a group, 48px between groups (`g-5` or `gap-12`), 64-120px between sections (the section component).

**Define hierarchy**
1. Define where the audience should look first.
2. Establish a flow that matches the message of the content.
3. Use whitespace to build that flow.

Size, weight, color and space all create priority. Change one or two per level, not all four.

## User experience

- **User interface** is the presentation of a product: how it looks and feels.
- **User experience** is the overall experience someone has with the product.

Design is also how it works. The glass ketchup bottle looks good; the upside-down squeezable one works. Aim for the overlap between the user's goals and the business's goals. A page that serves only the business loses users, and one that serves only users does not pay for itself.

In practice:
- Every page offers a next step. No dead ends, including empty states and 404 pages.
- Errors appear next to the field and say how to fix the problem.
- Destructive actions ask for confirmation or can be undone.
- Links are `<a>`, actions are `<button>`.
- Design the empty, loading, error and very-long-content states, not just the perfect one.

**Work screens** are used all day by the same people: a POS, an order list, a dashboard. Here speed matters more than persuasion.
- The most-used action is visible without scrolling, on a phone and on a tablet. One extra scroll is small once and costly a hundred times a day.
- Order choices by how often they are used, not by alphabet. In a laundry shop, "Wash and Fold" comes before "Add-ons".
- Keep that order steady. People learn where a button is, so let the owner choose the order instead of reshuffling it automatically.

## Inspiration

The secret ingredient is looking at what leading designers do right.
- Collect designs you like.
- Try to understand everything about them.
- Why do they look good?
- What do these sites have in common?
- How were they built in HTML and CSS?

"Steal like an artist" means taking the principle and combining many sources. It does not mean copying one site's layout, text, images or brand.

## Conversion

1. **Build trust.** Show who is behind the site, and add a short promise near the form ("No spam").
2. **Repeat the primary action.** In the navbar, the hero and the end of the page, with the same words and color.
3. **Grab attention.** One strong element, or a pop-up used with care (see the recipes).
4. **Tell the benefit.** "Try it for free" beats "Submit". The button says what people get.
5. **Do not ask for too much.** Every extra field loses people. Name and email is often enough.
6. **Use social proof.** Testimonials with a name and photo, client logos, ratings.
7. **Use urgency.** A real deadline.
8. **Use scarcity.** A real limited quantity.

**Note:** 6, 7 and 8 must be true. Fake reviews, false stock counts and resetting timers are illegal in many countries and destroy the trust from rule 1.

## Writing details

From the typography and interface guides linked in the resources:
- Curly quotes and apostrophes (“ ” ’), an en dash for ranges (9–5), and … as one character.
- Numbers in table columns use `font-variant-numeric: tabular-nums`.
- Headings and buttons are specific: "Save changes", not "OK".
