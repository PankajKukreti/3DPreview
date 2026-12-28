**First open "READ FIRST - one page.md". Then this.**

# Smart build: read this before every build

**One rule above all: never make what is already made.**

## 1. Before any code
1. Write the list of changes. One line each.
2. Write the minutes beside each line.
3. Every line over **2 minutes** goes through the five questions below.
4. Tell him the total time in one line. Start only on the word **"code"**.

## 2. The five questions, for every part over 2 minutes
Ask them in this order. Stop at the first yes.

| | Question | If yes |
|---|---|---|
| 1 | Do we need it at all? What happens if we leave it out? | Leave it out |
| 2 | Is it already in our own files? | Move it or change its colour. Do not write it again |
| 3 | Does the phone or the browser already do it? (swipe, zoom, share, Back, save, fit to size) | Use that |
| 4 | Is there ready, free code online that we are allowed to use? | Take it, change only colours and words |
| 5 | Can it be cut into smaller parts? | Cut it, and ask the five questions again for each part |

**No endless loop:** at most 3 rounds for one part. If it is still over 2 minutes, tell him in two lines what is heavy and what the lighter way is. He decides.

## 3. While building
- Everything comes from one place: names, colours, sizes, buttons. Change it there, and it changes everywhere.
- Bars keep their size. The product fills the space that is left. Remove a part, and the rest adjusts by itself.
- Every feature has one on/off line.
- Build all points together, once. No versions in between.
- No new words, no new buttons, no new page style without asking.

## 4. Checking
- His approved picture is the plan. Build exactly that.
- One check only: it opens without sign-in, nothing overlaps, the computer version is unchanged.
- Fix only what is really broken. Do not test the same thing twice.
- He tests swipe, hold and tap on his own phone.
- Say plainly what was not checked.

## 5. Talking to him
- Two lines. A longer answer only when he asks for it.
- One picture before the code, not ten messages.
- When he gives feedback: write it down, wait for "that's all", then change once.
- Never start anything without his word.

## 6. Used on the phone build (v31)

| Part | First plan | Smart way |
|---|---|---|
| Swipe between photos | Write it | The phone's own swipe |
| Zoom | Write it | The phone's own two-finger zoom |
| Share | Link, copy, paste | The phone's own share menu |
| Sizes | Calculate them | The browser fits by ratio |
| Loading screen | New one | The one we have, new colour |
| Name, colours, About, downloads | New phone page | The same parts, moved |
| **Time** | **85 minutes** | **about 8 minutes** |

## 7. Adding a new product: the order that works
Learned with the paint drum. Do it in this order, and it is right the first time.

**Before "code"**
1. Look at every picture he sent. Write what you see: shape, height against width, material, lid, handle, rings, holes.
2. Read the keyline: bleed, trim, safety, panel middles, places that must stay free. Send him the table.
3. Check the real size of this kind of product on the internet, at least two sellers.
4. Does the keyline height fit the product? Round product: width = design length ÷ 3.1416. Tell him at once if it does not fit.
5. Ask only what the files cannot answer: size, colour of the lid, handle up or down, is a frame printed or only a guide.

**Building**
6. Reuse: a round or wrapped shape starts from `drum.js`, `can.js` or `book.js`. The list of places to connect a new shape is in MAP.md.
7. The design goes on at 100 percent on the trim area. A shape that is narrower at the base shrinks the design by the same amount in width and in height.
8. Missing height: continue only the background, the same amount above and below. Blend the two edges so there is no line.
9. Long design: two pictures, front half and back half, so small text stays sharp. No grain on white text, logos and codes.
10. Places that must stay free belong to the product (`areas`). Handle and bump belong to the shape.
11. Handle and lid colour use the switches we already have: Show cap and Cap colour.

**Checking, once**
12. Measure the QR code or a round logo: file, product, screen. Give him the numbers.
13. Turn it all the way round: the line behind the handle, the back, the top.
14. Look at Keyline, Flat view and the PDF.
15. Say what was not tested. Zip only on his word.

## 8. Quick and shared builds
1. Write the list with minutes beside every line. Same place in the code = one job. Rule book, version and test page are done once.
2. A heavy new page that stands alone: write a ready text for Google AI Studio. Name the function, what goes in, what comes out, colours, sizes, behaviour and a demo. Join it here afterwards.
3. Joining a page: take only its own part, put it in a shadow root so no style can mix, load it only when it is opened.
4. A change that must be seen needs an example in the test page.
5. Several opening screens: the first one stays until the last one is ready.
6. The test page is always built in a new, empty folder.

## 8. Variations: several ideas for one bucket
1. Add the bucket once with the first picture. Every other idea is a variant of it: + Add variant, with its name, for example Design 2.
2. Pictures: JPG, 920 x 274 mm with bleed or 914 x 267.5 mm, about 8000 pixels wide. The bleed is cut off by the tool.
3. Update design: click a design on top, move it left or right. Check the sides. X, and it stands on the main screen.
4. Open detailed PDF: two pages for each design, the bucket and the full design. Download when it is right.
5. When the client has chosen one: delete the other variants. With one design left, the button gives the normal detailed PDF.
6. The same move must be made in the print file: the tool moves only the preview.

**The code:** `bucket.js` (body), `product.js` (one number, any picture), `parts/middle.js` (still sides), `parts/allpdf.js` (PDF for variations), `parts/seepdf.js` (look first).
