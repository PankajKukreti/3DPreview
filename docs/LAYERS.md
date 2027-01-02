# LAYERS: how the tool is built

Like floors of a house. A floor may use what is below it, never what is above it.

| Floor | What stands there | Files |
|---|---|---|
| 1. Base | Saving, the 3D room, the words, the list of parts | `store.js`, `viewer.js`, `panels.js`, `shapes.js`, `kinds.js`, `alone.js`, `parts.js` |
| 2. Products | One file for each kind | `can.js`, `bottle.js`, `bottle880.js` with `body880.js`, `book.js`, `drum.js`, `bucket.js`, `pouch.js`, `booth.js` |
| 3. Shared look | Colours, movement, icons | `theme/theme.js`, `theme/glide.js`, `icons.js` |
| 4. Places | Where things stand | `phone/look.js`, `computer/look.js` |
| 5. Parts | One feature, one file | the folder parts, `product.js`, `pdf.js`, `keyline.js`, `backup.js`, `picker.js` |
| 6. Pages | Join the parts | `studio.js` (Edit), `client/client.js` (client link) |
| 7. Door and server | Who may come in | `live/door.js`, `functions/[[path]].js` |

## If one breaks, the rest goes on

Every kind of product and every part is loaded on its own (`alone.js`). A broken one is hidden, and the tool says "Not working right now", with its name. Tested on 26 December 2026: each file below was broken on purpose, and the tool still opened.

| Broken | What stops | What goes on |
|---|---|---|
| `can.js`, `bottle.js`, `bottle880.js`, `book.js`, `drum.js`, `bucket.js`, `pouch.js` or `booth.js` | Only this kind of product. In the list it says "Not available right now" | All other products. If it was the last open product, the next one opens |
| `parts/settings.js` | More settings, and Backup, because it stands inside | Everything else |
| `parts/share.js` | Share | Everything else. Links that were sent before go on working |
| `pdf.js` | Download detailed PDF **and Share**, because every link carries the PDF | Everything else |
| `keyline.js` | Download keyline | Everything else |
| `backup.js` | Backup | Everything else |
| `product.js` | Add product, Upload new version | Everything else |
| `parts/compare.js` | Compare size | Everything else |
| `parts/about.js`, `parts/downloads.js` | That part | Everything else |

**What still stops the whole tool:** the base (floor 1), the shared look, `gallery.js`, `products.js` and `studio.js`. These are connected with everything. Change them seldom, and check more afterwards.

**The client link** is separate from Edit. A fault on Edit does not reach it. Products and Compare size stand alone there too. About, Downloads, Background and Send feedback do not yet: a broken one would stop the link.

## Switching something off by hand
One line in `parts.js`: write false. The button and its work are gone, and nothing else changes.

## How things load
- All files are asked for at the same moment. The list stands in `index.html` and is written by `docs/tidy.py`.
- A finished picture of the product stands there first, then the 3D takes its place.
- A phone gets a lighter copy of a large design. The PDF and the client link always use the full one.

## The files behind the sign-in
`_routes.json` lists what everybody may load. A new file that the client link needs must be added there, or the client sees an empty page. `docs/tidy.py` stops if one is missing.
