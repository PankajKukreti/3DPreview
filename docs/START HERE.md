# START HERE: find the right place in one minute

**How to use this page:** find your line in the table. Read only the note it names, change only the files it names, check only what it names. Everything else stays closed.

## 1. What do you want to change?

| I want to change | Read only | Usually in this file | Check only |
|---|---|---|---|
| The box | `MAP.md` | `panels.js` | The box |
| The metal can | `MAP.md` | `can.js` | The can |
| The handle bottle | `MAP.md` | `bottle.js` | The bottle |
| The book | `MAP.md` | `book.js` | The book |
| The paint drum | `MAP.md` | `drum.js` | The drum |
| The metal bucket | `MAP.md` | `bucket.js` | The bucket |
| The bottle 880 ml | `BOTTLE 880.md` | `bottle880.js`, `body880.js` | The bottle 880 ml |
| The zipper pouch, or the same in another size | `POUCH.md` | `pouch.js`, `pouch185.js`, `parts/eachside.js` | The pouch |
| Several ideas for one bucket (variations) | `SMART-BUILD.md`, part 8 | `product.js`, `parts/allpdf.js` | One move and the PDF |
| The booth | `MAP.md` | `booth.js` | The booth |
| Add a new kind of product | `products/new.md` | `public/new-product.txt` | The new product and one old one |
| Edit | `MAP.md` | `studio.js`, `products.js` | Edit |
| Client page and client link | `MAP.md` | `client/client.js` | Client page and one link |
| Online store page | `MAP.md` | `parts/onlinestore.js` | Store page |
| Add product, Upload new version | `MAP.md` | `product.js` | One whole update |
| Share | `MAP.md` | `parts/share.js` | Share window and one link |
| Opening, loading, sign-in, updates | `MAP.md` | `live/door.js`, `loader.js` | One start |
| One button or one part | `CHECKS.md` | its file in the folder parts | That button, on the screens where it stands |
| A colour, an icon, a word | `STYLE.md` | `theme/theme.js`, `icons.js` | One screen on the phone, one on the computer |
| Something only on the phone | `PHONE IS AN APP.md`, `RULEBOOK.md`, part 4 | `phone/look.js` | The phone |
| Something only on the computer | `RULEBOOK.md`, part 5 | `computer/look.js` | The computer |
| Something on both | `STYLE.md` | `theme/theme.js` | Both, once |
| The server | `LAYERS.md` | `functions/[[path]].js` | Sign-in and one link |

## 2. All documents

| Document | What it answers |
|---|---|
| `READ FIRST - one page.md` | Twelve questions before every build, and the table of pieces |
| `LAYERS.md` | How the tool is built, and what stops when one part breaks |
| `MAP.md` | Every file with its line numbers. Written by a small program, so it is always right |
| `CHECKS.md` | What to check for which change, and what not to check |
| `STYLE.md` | Colours, sizes, icons, words, pop-ups, and the mistakes that came back most |
| `OWNER.md` | How the owner thinks, what he cares about, his taste, his way of working |
| `HELPERS.md` | Which work goes to another tool, and the ready texts for it |
| `RULEBOOK.md` | All locked rules and the mistake counter with every point |
| `ALL MISTAKES.md` | Every mistake since version 1 in one list, up to 28 December 2026 |

## 3. The order for every change

1. Find the line in table 1. Read that one note and `READ FIRST - one page.md`.
2. Write the list with minutes. Wait for "code".
3. Change only the named file.
4. Check only what the line names. See `CHECKS.md`.
5. Run `docs/tidy.py` (map and loading list) and `docs/guard.py` (nothing is lost).
6. Add one line to `history.js`.
