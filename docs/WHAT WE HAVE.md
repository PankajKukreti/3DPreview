# WHAT WE HAVE: look here first. Search one word, for example: grep -i "design" "WHAT WE HAVE.md"

| Feature | Words to search | Where | Seen on |
|---|---|---|---|
| Row Design 1, 2, 3 | designs, variants, versions, options | `product.js` mates, swap | bucket |
| Add variant (another size) | size, colour, fragrance | `products.js` + Add variant, `studio.js` addSize | all |
| Make a copy | duplicate, plus | `studio.js` copyOf | all |
| Delete and bring back | minus, remove, undo | `studio.js` remove, Deleted products | all |
| Place a picture on the keyline | zoom, move, centre, mm, dpi | `parts/place.js`, `parts/onkeyline.js` | all |
| Picture goes round, one number saved | position, left, right | `product.js` hold, put | bucket |
| New picture keeps the old place | replace, update | `product.js` renew | bucket |
| Update only one printed part | sides, panels | `artwork.js` cutPanel, toSlots | booth |
| Look at every side | front, back, left, right, top | `sides.js`, `parts/middle.js` | all |
| Places that stay free | grey, seal, zipper, label box, handle | `marks.js`, card: grey | drum, bucket, pouch |
| Show or hide one part | cap, handle, hanging hole | `parts/settings.js` cap, card: option | can, drum, bucket, pouch |
| File matches its shape | size, recognise, same product | `shapes.js` shapeFor, fits | all |
| PDF of one product | detailed PDF | `pdf.js` | all |
| PDF of all designs | variations, five designs | `parts/allpdf.js`, `parts/seepdf.js` | bucket |
| Compare size | hand, person | `parts/compare.js` | all |
| One link for all designs | share, client | `parts/share.js` | all |
| Light by material | metal, film, card, plastic | `materials.js` | all |
| One side on its own (front, back, bottom) | side, upright, row | `parts/eachside.js` (the whole screen), `parts/onkeyline.js` placeOnSide | pouch |
| + and − for designs | copy, delete design | `product.js` plus, minus, `studio.js` more, less | pouch, bucket |
| You already have this size | same size | `product.js` sameSize | all |
| Remove picture of one side | plain white | `parts/eachside.js` remove | pouch |
| Shines on film, tall lamps of the bucket | light, film | `materials.js` FILM, `lamps: 1` in the card | pouch |
| Keyline of one side, helper lines | keyline, oval, guide | `keyline.js` sideKeylineSvg, onSide, `guides` in the card | pouch |
| Read the back in Flat view | turn film, upright | `viewer.js` turnFilm, `gallery.js` readBack | pouch |
| PDF with the sides beside each other | upright, page 2 | `pdf.js` filmSides | pouch |
| Cap in the colour of the design | cap, main colour | `parts/maincolour.js`, card: capFrom | bottle 880 |
| Two labels with their own cut line | label, sticker, front, back | card: cuts, `keyline.js`, `pdf.js` | bottle 880 |
| One shape in several sizes | family, size | `product.js` sizes, card: family, choice, under | pouch |
| Move a product into another folder | drag, client, yellow | `products.js` landing, moveTo | all |
| Join two folders | rename folder, same name | `products.js` moveTo | all |
| A new product | card, shape | `NEW PRODUCT.md`, `pouch.js` | pouch |

**Three questions before any plan:** Is it in this table? Then copy it. Is it not? Then the four questions in `NEW PRODUCT.md`. Was something new made? Then add one line here.
