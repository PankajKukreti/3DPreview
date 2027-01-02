# BOTTLE 880 ml: everything about it

Written on 2 January 2027, v36.

## 1. The numbers

| What | Number | From |
|---|---|---|
| One label | 95 × 140 mm | the printer's file |
| Both labels side by side | 193.27 × 140.31 mm | the printer's file |
| Lower edge of the label above the table | 7.5 mm | photos |
| Body without cap | 205 mm high | photos |
| With cap | 265 mm high | photos |

The size of the bottle itself is measured from photos only. So the tool shows **only the label size**.

## 2. The files

| File | What it does |
|---|---|
| `body880.js` | Only the shape: body, cap, level strip. Made as one piece, longer than 300 lines on purpose. Do not correct single numbers in it by feeling |
| `bottle880.js` | The product: labels, cut line, flat view, and the product card at its end |
| `parts/maincolour.js` | Finds the main colour of the front label for the cap |

`surfaceZ(x, y)` in `body880.js` says how far the front stands forward. Body and label use the same numbers, so the label never floats or sinks in.

## 3. How it differs from the other products

- Two labels, front and back, each its own picture. They already stand upright on the keyline (the last number of a side in the card is 0).
- Each label has its own cut line (`cuts` in the card). What stands outside it is bleed.
- The cap has the main colour of the design until somebody chooses another colour.
- The level strip is painted into the plastic. It is never a second layer.

## 4. What went wrong, and the lesson

| What he saw | Why | Better way |
|---|---|---|
| Base curved like a boat | The corner went up too far | It stands flat on the table, like real life |
| Label folded | The surface bent sharply at the edge of the label | One calm curve over the whole face |
| A box | Everything made flat to stop the fold | Flat is not the answer to a fold |
| An egg | Only the widths were measured | Look at the faces and their soft edges too |
| Artwork not visible from the side | The front was flat like a board | In the photo one sees the label from the side: so the face swells |
| Numbers right, look wrong | Built without looking | Put it beside the real photo from the same angle before the link goes out |
| Other bottles from the internet | Same kind, not the same bottle | Only the real product counts |

## 5. What worked

One finished bottle shape went to another tool that could look at it while working, with the real product page, what is right, what is wrong and why, and the mistakes. Then he compared it with his own eye until it was right.
