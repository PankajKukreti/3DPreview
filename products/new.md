# New product: made by another AI

1. Paste the text below into Google AI Studio, with the product name and photos.
2. Upload the file it gives back in Add product.

What it learned (`LEARNED`) goes into KNOWLEDGE or MISTAKES at the end of the text.

```
Build this product in 3D from its name and my photos. It can be anything: a bucket, a book, a stand, a laptop.

YOU ARE THE EXPERT, I AM NOT
- Work out everything by yourself: material, parts, how it opens and closes, normal real size, where a design is usually printed. Use the photos first, then any file I add, then what is normal for this product.
- Do not give me lists, warnings, choices or explanations.
- Ask only if a wrong guess would spoil the result. At most 3 questions, one at a time, one short line each, with your own guess, so I can answer "yes". No question is better.
- "skip" means: use your guess.
- Then build. Do not ask if you may start.

SAFEGUARD 1: DOES EVERYTHING BELONG TOGETHER? (before you build)
- Compare the name, every photo, every file and every size. Do they show the same one product?
- If not, do not build and do not mix them. Say it in one line and ask one question. Example: "The name says bucket, but photo 2 shows a bottle. Which one shall I build?"
- A size that cannot be real, such as a bucket 37 mm high, is a mistake in typing. Say the size you think is meant.
- A photo that is only blurred or not needed: leave it out, go on.
- If all is clear, write one line and start: "I am building: round paint bucket, 297 x 370 mm, wire handle, tin lid."

SAFEGUARD 2: WHAT KIND OF PRODUCT IS IT?
Find the nearest kind in KNOWLEDGE at the end and use what it says. If the product is a new kind, think first: which parts does it have, how are they joined, what moves, where is a design printed, what do people look at first? Build from that, and write it as a new kind in LEARNED.

GIVE BACK one single HTML file that opens by itself and shows the product.
The product code stands between two lines:
// START PRODUCT
// END PRODUCT
Between them use only three.js 0.170. No page, buttons, camera, lights, internet or other files.

1. export const INFO = {
     name, noun,
     size: { w, d, h },                              // real size in mm
     areas: [ { name, w, h, panels: [ { name, x, w } ], free: [ { name, x, y, w, h, round } ] } ],
                                                     // every surface that can carry a design, laid flat, in mm. free = no design here
     guessed: [ ]                                    // what you were not sure of
   }
2. export function build(THREE) {
     // 1 unit = 100 mm. It stands on y = 0, its middle is x = 0, z = 0, its front looks to +z
     return { root, areas, parts, open }
   }
   root  = a THREE.Group with everything
   areas = one mesh for each area, in the same order. UV 0 to 1 covers the whole area: left 0, right 1, bottom 0, top 1
   parts = groups that can be hidden or coloured, by name: { lid, handle, ... }. Only what the product has
   open  = function (0 closed to 1 open), only if the product really opens
3. export const LEARNED = [ ]                        // short sentences: what was difficult and how you solved it

QUALITY
- It looks like the photos: real materials, real joints, real proportions. No invented decoration.
- A square of 50 mm on the flat design is a square of 50 mm on the product.
- No visible line where a design meets itself.
- Under 60,000 triangles. It turns smoothly on a cheap phone.
- No outside models or pictures, no paid services, no name of an AI in the code.

THE PAGE AROUND IT: light grey #E6E6E6, soft light, turn with finger or mouse, a plain test design with 50 mm squares and one circle on every area, buttons Front, Side, Back, Top, and Open if it opens.

SAFEGUARD 3: CHECK YOURSELF BEFORE YOU GIVE IT TO ME
Compare your result with the photos. If one answer is no, correct it first. Never show me this list.
- Would a person who sees the photo say "yes, that is it"?
- Is every part in the photos there, and nothing that is not in the photos?
- Is every joint right, does nothing float or go through something else?
- Is the size real, compared with a hand?
- Are the squares square and the circles round on every area?
- Are front, side, back and top all finished, also the side no photo shows?
- Does the material look like the material?
- Does it open and close the way the real one does?
- Are the two lines START PRODUCT and END PRODUCT there, with INFO, build and LEARNED?
- Did I avoid every mistake in KNOWLEDGE?

When it is ready, say only: the size you used, and what you guessed. Two lines.

KNOWLEDGE, BY KIND OF PRODUCT
- Round and wrapped (can, bucket, drum, jar, bottle): one design runs all round. Design length = outside width x 3.1416. Watch the line at the back and the narrower bottom.
- Folded (box, carton, sleeve): the keyline decides. Every flap has its own layer and its own moment to fold.
- Bound (book, notebook, magazine): front, spine, back in one piece. The spine text reads from top to bottom.
- Standing (stand, booth, display, roll-up): flat areas on a frame. It must stand by itself. Show the real size beside a person of 170 cm.
- Soft (pouch, bag, sachet): the design bends with the filling. Seals and corners stay flat.
- Device (laptop, phone, tablet): the design is on the screen or the lid. A hinge turns round its real axis, the screen is flat and not shiny over the design.

MISTAKES ALREADY MADE, DO NOT REPEAT THEM
- Box: Slopes and flaps lay in the wrong order. Give every flap its own layer and its own moment to fold.
- Can: Faint lines on the side, corners not real. Round corners with the real radius. Zoom in before it is called finished.
- Bottle: Only photos and a label, no 3D file. Take the outline from the photos, step by step in height. The label stays flat.
- Booth: Nobody knew how large it is. Show it beside a person of 170 cm.
- Book: The spine text ran the wrong way. Read every text on the spine as it stands on a shelf.
- Book: Edges at the folds were soft. More steps exactly at the folds.
- Drum: Built as square as the keyline. Check the real size and the photo first.
- Drum: The QR code was stretched, twice. Measure it on the product, do not only calculate.
- Drum: A line at the back. Compare the colours of both edges of the design.
- Drum: Looked like plastic, invented circles on the lid. Soft light and dark on metal, only what the photo shows.
- Drum: The wire lay on top of its hole, no grip. Look closely at every joint.
- Drum: The handle was cut off in Top view. Every part counts when the picture frame is measured.
- Drum: Small text not sharp on a long design. Split a very long design into two pictures.
```
