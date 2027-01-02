# NEXT CHANGES: written down, not started (2 January 2027)

**Part 1: the pouch**
1. Front, Back and Bottom, in the row where the bucket shows Design 1 to 5 (no button for the whole pouch: a full keyline file is recognised by itself): each side is chosen, placed and changed on its own, always upright.
2. Seals, zipper and hanging hole are shown while placing.
3. Pictures of Front, Back, Left side, Right side and Bottom, on the screen and in the PDF. The pouch can be turned to see it from below.
4. Size written width × height × depth, for every product, everywhere (list, settings, PDF, Compare size).
5. Real names from the trade: Front panel, Back panel, Bottom gusset, Side seal, Zipper on the keyline. Front, Back, Bottom for the client.
6. The tool keeps a list of shapes and sizes and says "You already have this size" before a product is made twice.

**Part 2: designs**
7. + and − beside Design 1, 2, 3. + copies the open design, − takes it away (it can be brought back from Deleted products).
8. Another size stays Add variant.

All of this stands in the test tool since 2 January 2027. It goes into the real tool when the pouch is finished.
9. The bottom is that of a filled pouch: an open oval, seen straight from below (built after looking at real photos).
Words: Design 1, 2, 3 = different ideas, the client chooses one. Version 1, 2, 3 = corrections of the chosen one.

**Feedback of 2 January 2027, 13:56, open (he is not finished yet)**
- Remove picture stands below, far from the picture. It belongs on the picture itself, at its top right corner.
- He wants to see Front, Back and Bottom at once, not one at a time behind buttons.
- Next jumped from the front straight to the finished pouch. It should go to the side that is still left.
- A small visual clue on each side: done (tick) or still left. The bottom is optional.
- "What is this": an error message appeared on the main screen (cause not known yet, perhaps a cancelled download). Ask for the report.
- The PDF writes 70 × 260 mm under Left side and Right side. A pouch has no side panels, so no size there.
- Keyline: the bottom has no curve and no lines. Add guide lines, so anybody can imagine it.
- Download the keyline of one side only (front, back or bottom), upright. The button says which one. The file comes back to the same side by itself.

**2 January 2027, 14:10: everything above is built in the test tool (v35d).** Open: the cause of the error message is a guess (cancelled download).

**Feedback of 2 January 2027, 14:13, open**
- Flat design jumps between two screens: the three sides, and the placing. It must be one screen: the sides small at the top, the chosen one large below, with zoom and position.
- Seen by ourselves: "Before and after" comes and goes in the list on the left while a pouch is updated.
- Seen by ourselves: a side that was placed cannot be moved again, because only the finished cut is kept.
- 14:15 to 14:17: white line at the top edge (front and back do not touch there). Two Done buttons on the last step. Shines look grey on a dark design.
- "Download product picture" gives the slanted view. It must give the front, and the button must say so: Download front image.
- Seen by ourselves in his download: the pressed pattern of the side seals turns into straight lines at an angle, and the shine shows rings.
- Client is called "New product" in the test tool: confusing. Test client, and one line that says what a client is.
- Shape screen has only the full keyline, Flat design has two buttons. Same thing = same buttons everywhere.

**Second copies found by going through the tool (2 January 2027, 14:21)**
- PDF of all designs: written for the bucket only. Says "Metal bucket", metal ring and bucket sizes on any product.
- life.js reads the old size text, so the prompts have no real size.
- pouch.js `strips`: its own list of lines. Must come from `guides`.
- pouch.js `grey`, `guides`, `label`: the same numbers written three times. Must come from the constants at the top.

**The screen for sides, decided from his Google AI answer and IMG.LY, Zazzle, Zakeke (2 January 2027, 14:30)**
Middle: the chosen side large, always the same area. Beside or above it: the sides as small pictures, Done / Left / Optional. The 3D pouch small on the same screen, turns to the side you click. Two keyline choices: full, this side.
Not taken: undo and redo, a new Export button, a top bar. They are not asked for, or exist already.

**Part 1 is built in the test tool (v35e, 2 January 2027, 14:42):** one screen for all sides with the 3D beside it, one Done, closed top edge, one list of lines. Seen: the pouch from six sides. Not seen: the new screen, the lines in Flat view.
**Part 2 is open:** front image and its button, size in the prompts, client name and its line, shine on dark designs, rings in the shine, side seals at an angle, PDF of all designs for the pouch, the same sizes written three times in pouch.js.

**Feedback of 2 January 2027, 14:46 to 14:49, open**
- Round mouse only on 3D view, arrow on the still sides.
- Flat view upright: front at the top, a button "Read the back" turns the whole film. Same on the client page.
- PDF, page 2: front and back upright and readable, bottom with its curve. Page 3 stays as the printer needs it.

**Built in the test tool (v35g and v35h, 2 January 2027, 15:05). Checked only for typing errors, not seen on a screen yet:**
- Arrow on still sides, round mouse on 3D view, hand on Flat view. Flat view upright with Read the back / Read the front (gallery.js, so the client page has it too).
- PDF page 2 of a pouch: Front, Bottom, Back side by side, upright, one scale (`filmSides` in pdf.js, also used by the PDF of all designs).
- Hanging hole as a dashed line in Flat view and PDF, only when it is on (`holeLines` in the card).
- Shine in the colour of a dark design, fine grain against rings, dots of the seals 2 pixels larger (his idea).
- Prompts have the real size again. Download front image. Test client and one line about what a client is. Before and after stays in the list.
**Left out on purpose:** the same sizes written three times in pouch.js. Nothing to see on the screen.
**Rule:** no job over 5 minutes. Look for a ready solution online before giving a time.

**15:10, built (v35i):** placing screen: only Next is a coloured button. Choose another image has the arrow of Update design and its own line. Keyline choices and Centre are links, minus and plus belong to the zoom field. Not seen on a screen yet.

**Feedback of 2 January 2027, 15:12 to 15:20, open. All screens were opened and looked at (v35i).**
Job 1, placing screen: scroll and double click never change the image. No bleed or dpi text, only a real problem in a few words. Whole numbers, no % sign. Move left/right, Move up/down. Fit to side replaces Centre. Keyline: This side, Whole pouch. Title line with the cross stays on top. Cut corner of the minus.
Job 2, other screens: (a) Done twice and Next not yellow on Shape and Name. Only Next, Done on the last step. (b) "Left" on a side reads as the left side: No image yet. (c) Flat design has a tick and "Everything is up to date" while front and back are empty. (d) empty side offers three ways to add an image: box and yellow button stay. (e) Check the sides / Look at every side: one name. (f) Real-life pictures: the front image is not in the steps. (g) Pouch has Matt card and Glossy card: it is film, hide them. (h) More settings, Move the design: other words than the placing screen, and for a pouch it moves all sides together: hide for the pouch. (i) Client page: the online store button covers the colour note. (j) Flat view: names and sizes too small. (k) size text breaks before mm.
Seen working: Flat view upright, Read the back, seals stay dots at an angle, dark design keeps its colour, arrow on Choose another image.

**15:40, built (v35j):** both jobs above. Seen on a screen: update window, narrow window, real-life pictures, client page, settings. Scroll does not change the zoom any more.

**RULE FOR THE MERGE, 2 January 2027, 15:50 (his words): "do not change the functionality which is already working".** Old products: only words and the look of buttons may change. What they do stays as in v34m. So for old products: Centre keeps its job (only moves, zoom stays), Done stays where it was. Exception he asked for himself: mouse scroll never changes the image.
Small words: Fit to side only for a side. "Loading New product" gets the real name. More settings, Move the design: same words as the placing screen.

**Versions, 2 January 2027:** every version is kept whole under its number (v34m = live, v35j = finished pouch in the test tool). Every zip carries its version in the name, so one can go back to any of them.

**v35 Pouch, 2 January 2027: everything above is in the real tool.** Open: bottle light and shape, other pouch types and sizes, link to the Illustrator file, sizes of the pouch written only once in `pouch.js`.

**v36 Bottle, 2 January 2027: the 880 ml bottle is in the real tool.** Every version stays whole under its number.

## Next: the 1 kg handle bottle closer to the real one

Another bottle than the 880 ml one. Never mix their photos. No other maker's bottle as a reference. First in the test tool. Real size 137 × 79 × 221 mm. Only `bottle.js` and its small picture in the list change.

1. Foot: softly rounded, no diagonal cut at the corner, small notch in the middle of the side
2. Shoulder: nearly flat on top, short soft edge
3. Above the label: smooth, no tiny dents
4. Handle from behind: one smooth band, no sharp folds
5. Handle hole: tall, nearly straight outer side
6. Label area: shallow soft recess that follows the label's curve, no hard ridges
7. Inner cap: smooth, no ribs
8. Clear cup: straight, taller, flat top, slanted thread lines

Left out: the raised brand name on the shoulder.

## Waiting in the test tool, not approved yet

- Pouch 185 × 215 mm without zipper. It comes into the real tool only when he says it is good.

## Later

- Drag a product onto another folder in the list. Same name means the folders join.
- Bottle 880 ml: ledge under the handle a little stronger, if he wants it.
