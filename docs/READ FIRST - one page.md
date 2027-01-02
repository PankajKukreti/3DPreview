# READ FIRST. One page, before every build and before every test page

**LOCKED: test tool first, then production.** Nothing new goes directly into the live tool (`POUCH.md`, part 5).

**Before any new product or any prompt for another AI:** answer the seven real-life questions in `NEW PRODUCT.md` (rule two) and use the prompt parts written there.

**A new product, or a change to one:** open `NEW PRODUCT.md` first and put its filled checklist in the reply. Every plan starts with "Looked at:" and links. Rule one: no wrong information. Not known = not shown.

All points in the mistake list say one of these fourteen things. If one answer is no, correct it before he sees it.

| | Question | Seen how often |
|---|---|---|
| 1 | **Does the person see in the first second what this is and what to do?** Read every word aloud | most often |
| 2 | **Is it the same as on every other screen?** Same thing = one file, same look, same words, same icons, same movement | most often |
| 3 | **Did he already decide this?** Look in the locked rules and in this list first. A new decision replaces the old one | very often |
| 4 | **Is anything shown twice?** Does every line have only one job? | very often |
| 5 | **Is chosen yellow?** Never black, never green | often |
| 6 | **Does the space go to what is used most?** Rarely used things are small and folded away | often |
| 7 | **Is everything that belongs together in one place?** Top left first | often |
| 8 | **Fewest clicks?** What is needed every time is open at once, and it can also be closed | often |
| 9 | **Does loading say the name?** Never the old product, never an empty screen | often |
| 10 | **Is client artwork untouched?** Never stretched, QR code measured | five figures |
| 11 | **Only what he asked, and all of it?** Compare with his full list | often |
| 12 | **Time:** shortest true time, with the minutes for each part. Never moved | often |
| 13 | **Did he decide that the client sees this?** No version numbers, no counts, no earlier designs. If he did not decide it, it stays on Edit | new, 26 December 2026 |
| 14 | **On a phone: does it behave like an app?** Open `PHONE IS AN APP.md` and answer its 24 questions | very often, 26 December 2026 |

## Before any screen: take the piece that exists. Never draw a new one

| I need | I take | It is in |
|---|---|---|
| Sides of a product | Small pictures on the left, yellow line around the chosen one | `gallery.js` (`#thumbs`) |
| Change the view | Bar at the top right: 3D view, Flat view, Keyline, with icon and glide | `gallery.js` (`#mode`), `theme/glide.js` |
| Show the product | The grey area in the middle | `gallery.js` (`#gstage`) |
| All of this inside a window | The whole middle | `parts/middle.js` |
| Loading | Product picture, "Loading" with its name, moving line | `loader.js` |
| A product in a list | Picture, name, small lines | `parts/row.js` |
| Main button | Light cream, one on each screen | `.btn.dark` in `theme/theme.js` |
| Other buttons | White with a thin line | `.btn` |
| Number or text box | The boxes of More settings | `input` in `index.html`, `.three` for three in a row |
| On and off | The yellow switch of Share | `.sw` |
| Something is chosen or open | Yellow line, white background | `--pick`, `--pickline` |
| A small window | The Share window | `#shareWin` |
| A message | One small message at the bottom centre | `parts/chip.js` |

**Nothing in this table fits?** Tell him first, with the reason. Do not build it.
**A page from another tool** (Google AI Studio) brings only its work. Its buttons, boxes and switches are replaced by ours when it is joined.
**No empty moment:** a click shows something at once. The loading starts with the click and ends when the next thing stands there.

**The order of work**
1. Read this page completely.
2. Write beside each point of the plan which question it answers.
3. For every part of a screen: find it in the table of pieces above.
4. Build. Run guard.py.
5. Look at every changed screen, on computer and phone, with the four eyes of the client: What do I want here? Do I see it at once? Is something twice or in the wrong place? Does it look and move like the rest?
6. Do the whole job once and watch the seconds between the steps.
7. Correct. Only then the test page.

**A mistake that comes a second time goes into guard.py**, not only into the list.
