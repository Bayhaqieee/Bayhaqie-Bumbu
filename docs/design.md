# Design

Near-black background, cream text, and one bright colour per product or spice. Host Grotesk is used throughout, with Bevan on the drawn product labels. Everything is flat 2D.

## Rules

- The padlock and key are an opening scene, not the logo. Cap Kunci is a supplier's brand.
- Spices are illustrations. Pages that show them also offer real photos on WhatsApp.
- Product pages use real photos of the packs, so buyers can recognise them.

## Spice drawings

[`spice.ts`](../src/lib/spice.ts) draws all 18 spices from curves. Each one is built from a spine and a width, and shadows and ridges follow that shape.

Every drawing has two poses with the same structure. `rig()` moves the numbers between them, which is how a chilli bends or a cardamom pod opens.

To add a spice, write a drawing function, add it to `SET`, then add its entry to [`dry.ts`](../src/lib/dry.ts).

## Poster styles

| Style | Motion |
|---|---|
| `band` | The name runs around a ribbon while the spice floats inside |
| `rows` | Rows of large words slide past |
| `burst` | The name stacks up and pieces fly out |
| `giant` | Letters zoom out and the spice drops in |

Posters run only while visible. On small tiles the shapes are updated in turns to stay smooth on phones.

## Reduced motion

When a visitor's device asks for less motion, scenes show their final layout and nothing moves.
