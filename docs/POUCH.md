# POUCH: everything about the stand-up zipper pouch, and how to make another size

Written on 2 January 2027. Everything needed stands here. Nobody has to remember anything.

## 1. The numbers of this pouch (from the client's keyline, in millimetres)

| What | Number |
|---|---|
| Finished size | 220 wide × 260 high, gusset 45 |
| Flat film, lying on its side | 620 × 220 |
| Along the film | 260 front, 2.5, 2.5, 90 bottom (10 + 70 + 10), 2.5, 2.5, 260 back |
| Front ends, back begins | 262.5 and 357.5 |
| Seal at the top, the sides and the bottom | 10 |
| Zipper | 30 to 43 from the top |
| Curve in the bottom (only to see it, never a cutting line) | 35 to each side of the middle fold |
| Hanging hole, can be switched on | 8 × 34 slot with a round top, in the middle of the top |
| Size in words | W 220 × H 260 × Gusset 45 mm |

Gusset 45 is half of the 90 of the bottom. It is **not** how deep the filled pouch stands. That number is not known, so it is not shown.

## 2. How the pouch differs from the other products

| | Bucket and drum | Box and can | Pouch |
|---|---|---|---|
| The design | One picture goes round | One flat sheet with all panels | Front, bottom and back, each its own picture |
| Left and right side | Part of the picture | Real panels with a size | Only seams. No picture, no size |
| Back on the flat sheet | Upright | As on the keyline | Stands on its head. So: Read the back |
| Flat view | Lies, unrolls | Unfolds | Stands upright, front at the top |
| Keyline | One file | One file | Whole pouch, or only this side |
| PDF page 2 | The design on the keyline | The design on the keyline | Front, bottom, back side by side, upright |
| Seen from below | No | No | Yes, the bottom is an open oval |
| Light | Metal | Card, or metal | Film. The shine takes the colour of the design |
| Materials offered | All | All | Standard, Plastic, Metal. Never card |
| Update window | Done stays on the left | Done stays on the left | Only Next, Done on the last step |
| The link beside the zoom | Centre: moves only, zoom stays | Centre | Fit to side: full size and in the middle |

## 3. The same pouch in another size

**As it is now there is one size.** The numbers stand in `pouch.js`. A new size is made like this:

1. **Read his keyline completely.** Write down the nine numbers of the table in part 1. One is missing: ask him, never guess.
2. Same shape and only other numbers: copy `pouch.js`, give it a clear name, change the constants at the top: W (width), H (height), BASE0 and BASE1 (where the bottom begins and ends), LONG (whole film), SEAL, OPEN, ZIP.
3. **Then the product card at the end of the file.** Some numbers stand there a second time and must be changed by hand: `label.panels` (names and size text), `grey`, `words`, `guides`, `hole`, `holeLines`, `size`, `real`, `page` and `area` (in points: mm × 2.83465).
4. The belly and the small folds are made for 220 × 260. For a size that differs by more than about a third, compare with a photo of a filled pouch and correct `belly`.
5. One line in `kinds.js` (file and name), the small picture for the shape list, two lines in `_routes.json`.
6. Test tool first. See part 5.

**Another kind of pouch** (side gusset, flat bottom, spout, window) is a new shape, not a new size. Start with `NEW PRODUCT.md`.

## 4. What we learned from the pouch

| What went wrong | Lesson |
|---|---|
| 70 × 260 mm stood under sides that do not exist | Only what is real gets a name and a size |
| The bottom was folded like an empty pouch | Look at real photos, filled, also from below |
| The pouch looked grey and flat | Film needs strong lamps and deep colours. Put it beside a real photo |
| White film light made dark designs grey | Shine makes the colour lighter. It never lays white over it |
| The dots of the seals turned into lines at an angle | A pattern needs about 3 pixels on the screen also when turned. His idea: 2 pixels more |
| The client had to turn his head | Everything that is read stands upright: screen, client page, PDF |
| The PDF was forgotten | Every change on the screen is asked again for the PDF, the client page and the downloads |
| Curve and lines were missing in one view | One list of lines for all views |
| Two screens for one job, jumping | One job, one screen |
| Scrolling the page changed the picture | No hidden mouse actions. Zoom has buttons |
| "Bleed is missing on the left, 12.7 mm …" | A message is a few words, and comes only when there is a problem |
| "Left" under a side was read as the left side | Read every word aloud. Can it mean something else? |
| Many buttons that look the same | One coloured button on a screen. Small things are links |
| A tick although two sides were empty | A tick means really finished |
| Extra things nobody asked for (a 3D view beside the placing) | Only what he asked |
| Time told, then changed | The time told is the most it may take |
| Two files had not arrived on GitHub since v34i | Before a new zip, compare with what is really online |
| The backup did not know the pictures of each side | Something new is saved? Then the backup must know it too |
| Sizes changed their order. Old client links still have the old one | A change in saved text must still understand the old text |

## 5. Test first, then production. No exception

1. **A new product never goes directly into the live tool.** It is built in the separate test tool.
2. He looks at it and tests it there. All feedback is corrected there.
3. **Compared with the version before:** what worked stays as it was. Old products may get new words or a new look, never another behaviour.
4. **A person says it is good.** Only then it is moved. Not because it is finished, not because the time is over.
5. Before the move: compare with GitHub, keep a full copy of the live version, download a backup of all products.
6. Out of the files: test product, test client, test page, test title, the test door for downloads.
7. One zip with the version in its name. He uploads it.
8. After the upload one old product and the new one are opened once.
9. Something is wrong: Cloudflare, Workers & Pages, the project, Deployments, three dots at the last good one, Rollback. The products are not touched by this.

**Test tool and live tool have the same files.** Only these differ: `index.html` (title, LIVE line), `store.js` (test product), `downloads.js` (one line), `studio.js` (one line, the store page).

## The second size: 185 × 215 mm, no zipper (v36)

`pouch185.js`, made as a copy of `pouch.js` with other numbers. Film 530 × 185, gusset 45 (the bottom is 90 on the film), seals 10, no zipper, no hole. Filled it is 65 mm thick, so it does not look blown up. On the screen: choose Pouch, then the size.
