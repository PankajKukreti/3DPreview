# THE RULE BOOK · Real 3D Preview
**One file. Nothing else to read.** Read all of it before every build. A new decision replaces the old rule here, at once.

**Mistake counter: 705450 · Rating: 0 of 10**

## 0. LOCKED: hardcoded rules. They never change

**Only he opens a lock, by writing “unlock” and the number.** If a new wish goes against a lock: tell him first, change nothing. If the guard finds a locked thing changed, no file goes out.

| No. | Locked |
|---|---|
| 1 | The finger turns the 3D as in Keyline of version 31, in 3D view, Flat view and Keyline, on phone and computer |
| 2 | 3D is the hero on the home page. No second screen |
| 3 | Client page and online store show the same number of pictures |
| 4 | Texts he approved stay word for word: 3D view, Flat view, Keyline, Compare size, Background, Download detailed PDF, Send feedback, How it will look in an online store, Client link, Copy link, Open link |
| 5 | Order on the phone: name, 3D, views, small pictures, Background, About, downloads |
| 6 | Yellow means chosen. The rest is white and light grey. No black boxes, no green |
| 7 | No sign of one country, no Add to cart, no Buy now, no Amazon name or logo |
| 8 | Client links open without sign-in. The locked files stay behind the sign-in |
| 9 | Nothing starts before “code”. One time is told, and it is the maximum |
| 10 | What was finalised is not changed and not checked again. Only what he asked for changes |
| 11 | Every update has a letter: small v32a, v32b, v32c. Big: a new number. It stands in the panel and on the first line of every changed file |
| 12 | Updates load by themselves when the app comes back: every update writes its letter into `public/theme/version.txt`. No question, no button. Nothing unsaved is lost |
| 13 | What was finalised keeps its place: left aligned stays left aligned. Only the changed places are looked at, each one time |
| 14 | One job, one way to do it: one view, one OK. If two things on the screen do the same, one goes |
| 15 | The store is made from the same pieces as the client page. No new pieces |
| 17 | Phone: the first screen ends with Background, right above the downloads. The product keeps its size, the space round it grows |
| 18 | A new product is only a new product: same screens, same buttons, same words. Nothing else goes into that build |
| 19 | Desktop and laptop: all four icons. Mobile: only the chosen one |
| 20 | No address is given before it was opened. Say what opens there today |
| 1a | The online store page shows only still pictures, one by one. No 3D view, Flat view, Keyline or Compare size there. The client page keeps all of them, that is the difference |
| 21 | He tests look and feel. One check here: it opens, and the other products are the same |
| 22 | **New product: understand first.** Before "code" he gets a table with bleed, trim (die cut), safety and real product size, and one line on what I see in his pictures. He says right or corrects it |
| 23 | **Real size before shape.** Keyline, picture and real products on the internet must agree. If they do not, solve it before building. Still not known = not shown in the tool or the PDF, and said to him in the reply |
| 24 | **Client artwork is never stretched, moved or resized.** 100 percent, on the trim area. Only plain background may continue, and he is told how many millimetres |
| 25 | **Measure, do not only calculate.** A QR code must be a square and a round logo round: in the file, on the product, on the screen. He gets the numbers |
| 26 | **No line where the design meets itself.** The two edges must have the same colours |
| 27 | **The product must look like his photo.** Metal is metal, paint is matte with fine grain, holes are holes, wires go in. No decoration that the real product does not have |
| 28 | **The keyline helps the next designer.** It marks every place that must stay free, with its size: label boxes, handle, bump. The client's logo stands there once, white with a thin outline. The colour logo is in the PDF |
| 29 | **The same on every screen.** Edit, Client page, client link, phone and computer read one list (`marks.js`) |
| 30 | **Every addition needs a reason for the client.** If I cannot say in one line why the client needs it, it is not added |
| 31 | **Zips only after "code start zipping".** Until then only the test page is updated |
| 16 | Hints are movement, never text: one small wobble, once. No flicker |

**Before “ready”, five questions about the part that changed:** many or few (1, 6, 10)? long or missing? another product? another device, a slow phone? is everything from the last version still there?

## Pointers to myself: read these first, every time

1. **What was finalised is locked:** number of pictures, photos, texts, positions, sizes, colours. Adding something never takes something away
2. **Compare with the last version before every delivery.** Every line that changed must belong to a request of his. If it does not, put it back
3. **Do not check again what was finalised.** Check only what changed
4. **What he called perfect is reused exactly.** No new way for something that works
5. **The phone is its own device.** A finger is not a mouse, and a phone is slower than my machine. The browser must know what the finger does, not my code
6. **The main thing works first:** the 3D turns. Before that, no colour, no message, no zip
7. **Same product, same pictures.** Client page and online store show the same number
8. **Nothing starts before “code”.** No idea of mine is built without his word
9. **Trim first, then tell one time.** That time is the maximum
10. **Find the reason behind his words,** then look for the whole family of the mistake
11. **Short answers.** Say what is not checked. Say it if the cause is not proven
12. **Look up online what people are used to** before telling a number or a habit
13. **One small change: one file. Several files: one zip.** Never many files
14. **Every mistake goes into this one file,** at once

## Index
1. Smart build: five questions before anything
2. How to talk to him
3. Phone and computer, side by side
4. Phone: what stands where
5. Computer: what stands where
6. The look: colours, icons, words, button states
7. What a finger or a mouse does, also by accident
8. Mistakes on the phone, on the computer, on both, and when they happened
9. Check before he sees anything
10. Facts about the tool
11. What the mistakes cost, and every single one

---

## 1. Smart build: five questions before anything
Ask them for every part that takes more than 2 minutes. Stop at the first yes. At most 3 rounds, then tell him in two lines.

| | Question | If yes |
|---|---|---|
| 1 | Can we leave it out? | Leave it out |
| 2 | Do we already have it in our own files? | Move it or change its colour |
| 3 | Does the phone or the browser already do it? | Use that |
| 4 | Is it ready and free online? | Take it, change only colours and words |
| 5 | Can it be made smaller? | Cut it and ask again |

- **Start from the live page.** Change only the agreed lines. What is not touched cannot get lost
- One preview image first. Then the word **"code"**. Then one build, one check, one zip with everything
- Cross-check every answer three times against this page

**Plug and play: small change = one file**
- Every feature is one file, with its own look inside it. A small change touches only that file
- He gets **only that one file**, and one GitHub link that opens the right folder. He uploads it, and the site updates by itself
- Check only that part. The rest of the screens did not change, so they are not tested again
- **One zip only for a big update**, or when one change needs several files. Then everything is in it, once
- Before starting, say which one it is: "one file" or "zip"
- Very small request, like one button or one word: **30 seconds to 1 minute**. It never adds time to the running job
- Other small change: **5 minutes maximum**

**Time**
- Read the code first, then say the time. The time told is the **maximum**. Never move it
- If something will not fit, say so before the start, not in the middle
- **Nothing starts before the word “code”.** Not reading files, not a small extra, not a good idea
- No spare time inside the time. Say the shortest time that is true
- **Trim first, then say the time.** Ask the five questions about every part, three rounds, before he sees any number. The first number he hears is already the trimmed one
- He asks for a complete update: build it complete. Do not split it into patches
- Never add anything he did not ask for, also not a good idea. Say it, and wait
- Keep a test log. What was tested and not changed is not tested again

**The map: jump, do not read everything**
- `MAP.md` has the same order as his feedback: **phone or computer, then the page, then the part**. It gives the file and the line. Look there first
- Open only those lines. Never read a whole file, and never read the same place twice in one job
- After every update the map is made again by itself, so the lines are always right

**One theme for phone and computer**
- Only the places differ. Colours, icons, words, button shapes and messages are the same, and come from one theme file in the code
- The list is part 0 of `MAP.md`. Compare both screens with it after every change, without being asked

**Learn: one mistake, find its family**
A mistake is never alone. Before writing, and again before sending, go through these connections:

| If this changes | Look at this too |
|---|---|
| Phone | Computer. Same colours, icons, words |
| Client page | His own Client page, Edit, online store page |
| One button | Every button of the same kind |
| An icon or a word | Is it used for something else already? |
| What is chosen | What is seen, and what is downloaded |
| One product | Box, can, bottle, booth. Without a size, with a long name |
| One background | Black, white, transparent. Can everything still be read? |
| Something is added | What must stay? What is now there twice? |
| Signed in | Not signed in, as the client |

- A mistake that came twice becomes an automatic check that runs before every zip. A rule can be forgotten, a check cannot

**Before every answer and every build, in this order**
1. This Smart build part. 2. Section 3: phone and computer. 3. `MAP.md`: the theme and the line. 4. The connection table above
- If the answer is already written here, say where. Do not think it up again, and do not let him ask for it

**Small files, and a guard**
- One file, one job, **300 lines at most**, and one step on one line, so every line can be read. A file that grows bigger is split by its job
- Files are split when they are changed. A file that works and is not touched stays as it is
- The guard runs before every zip and names what is missing: a file, a button, a word, a colour outside the theme, a file over 300 lines, a file the client may not load
- The guard compares with the last version. Something that was there and is gone stops the zip

**Folders: the folder name says what is inside**

| Folder | Inside |
|---|---|
| `theme` | Colours, icons, words, buttons. One for phone and computer |
| `phone` | Where things stand on a phone |
| `computer` | Where things stand on a computer |
| `pages` | Edit, Client page, Online store page |
| `modules` | Background, Downloads, About, Compare size, Share, Feedback... one file each |
| `product3d` | Box, can, bottle, booth, light, camera |
| `files` | Reading designs, PDF, keyline, backup |
| `functions` | The server: sign-in, links |
| `docs` | Rule book, map, test log, the guard |

- `index.html`, `functions` and `_routes.json` keep their place, Cloudflare needs them there
- Files behind the sign-in stay behind the sign-in after they move. The guard checks it

**Colour, movement, messages (from v32)**
- Yellow #F5DC8C means chosen, a thin line in #E3C25A where a surface is too much. Everything else is white and light grey. No black, no boxes
- **If there is space, use it.** Every option gets room. What is chosen glides to its new place, on every screen, and its frame breathes a little with it
- Movement: 0.25 seconds, slows down at the end. Panels 0.3 in, 0.25 out. Nothing jumps
- A message says which product, what is happening, and when it is done. One message that changes its words
- Rating: 10 at the start of a version, one mistake is one point less

**Before the code**
- Write the list of changes, one line each, with the minutes beside it. Every line over 2 minutes goes through the five questions

**While building**
- Names, colours, sizes and buttons come from one place. Change them there, and they change everywhere
- The bars keep their size and the product fills the rest, like water. Take a part away, and everything else adjusts
- Every feature has one on/off line
- No new words, buttons or page styles without asking

**Checking**
- The approved preview image is the plan. Build exactly that
- One check at the end. Repair only what is really broken, never test the same thing twice
- He tests swipe, hold and tap on his own phone

## 2. How to talk to him
- **First line: the time.** How long, and ready at what hour. A longer list means a new time, at once
- Two lines. Long answers only when he asks
- Say what I do before I do it, also when I only read files. Never start without his word
- He speaks, the phone writes: look for the reason behind the words
- Say my own opinion with a reason. Never only agree
- While he gives feedback: write it down, wait, change once
- Say "preview image, before the build". No technical words
- **Small change: one file. Big update: one zip with everything.** Never several files, never the same thing twice
- Told twice means 5000 points

## 3. Phone and computer, side by side
**Same colours, icons and words. Each has its own places.**

| | Phone | Computer |
|---|---|---|
| Idea | Little space: only what is needed, the rest is folded away | Enough space: use it, everything can be seen |
| Direction | **Top to bottom**, one thing under the other, with the thumb | **Left to right**: products, photo, buttons. Inside a column one below the other |
| Pictures of the product | One at a time, swipe, dots below | All small pictures in a column on the left |
| 3D view, Flat view, Keyline | Bottom of the photo, no icons | Top right of the photo, with icons |
| Compare size | The last picture of the swipe | A button beside Keyline |
| My products | In the left panel, behind the three lines | Always visible on the left |
| About | One closed line with the size | One closed line with the size |
| Background | One line, six circles | One line, six circles |
| Downloads | One quiet line fixed at the bottom | Two buttons, one below the other |
| Images are saved | One by one, never a zip | In a zip |
| Turning the product | Hold half a second, then turn | Drag at once |
| Large photo | Tap | Click |
| Hover | Does not exist, only press | Hover and press |
| Rows | Folded away | One below the other, never squeezed side by side |

## 4. Phone: what stands where
1. **Top bar:** the product name in one line, share on the right. Three lines on the left only if there is more than one product. Nothing under the name
2. **Photo:** edge to edge, one colour. The product takes about 70% of the width, with space on all sides, the same size on every screen
3. Dots, then the three views in a white rounded bar
4. **Background**, six circles
5. **About**, closed. Open: all sizes and the RGB line
6. When scrolling: the online store as a card with a picture, one button **Send feedback**, then "Design by". The page ends there, no empty patch
7. **Bottom line, always visible:** Download images, Download detailed PDF
- **Edit:** the bottom line is Upload new version and, on the right, Client page. Below Background: More settings
- **His Client page:** one more line, Edit this product
- **Left panel:** logo, clients with their products, a real button Add product. At the very bottom, on soft grey: Invite a friend, Install app, Version history, a line, Sign out in calm red
- **Loading:** the product itself, faded and without a frame, "Loading in 3D" and a thin line. Then the product turns a little by itself
- **Messages** come at the bottom centre: "Hold to turn", "Saving 2 of 6 · Purple background", "6 images saved"

## 5. Computer: what stands where
Everything stays where it is on the live page. Locked.
- **Top:** name, client and version on the left, the logo in the middle, Edit and Client page on the right
- **Left:** his products. On his Client page the thin strip of round pictures
- **Middle:** small pictures, the product, the views at the top right with icons, the online store button at the bottom centre, the RGB line at the bottom left **in one line**
- **Right, client page:** About, Background, Download all images, Download detailed PDF, Download only this picture, Send feedback, Share with client
- **Right, Edit:** Upload new version, Background, the downloads, More settings, Share with client. Then, one below the other: Invite a friend, Install app, Version history, a line, Sign out in calm red
- Same loading, same little turn, same message at the bottom centre as on the phone

## 6. The look
| | |
|---|---|
| Text | `#1D2320` |
| Chosen view, main button | light cream `#FBF2D5` |
| Loading line, saving line | soft honey `#EBCD8C` |
| Lines | `#E0E5E2`, thin, only between different groups |
| Product area | `#E6E6E6` |
| Sign out | calm red `#B3423A` |
| Green | nowhere |

- **One thing is marked in one way only.** The open product: a thin dark line on its left. No yellow, no grey box
- **Icons:** images = download arrow. PDF = document. Share = three connected dots. Feedback = envelope. Two actions never share an icon
- **Words stay his words:** Download all images, Download detailed PDF, 3D view, Flat view, Keyline, Compare size, How it will look in an online store
- **Buttons:** normal white with a thin line. Hover very light cream. Press a little deeper, and the button goes in by a hair. While saving it cannot be pressed twice
- Never the same word twice in one line. No size means nothing is written there
- 16 at the sides. Nothing touches anything

## 7. What a finger or a mouse does, also by accident
- Swipe = next picture. Hold = turn. Up and down = the page moves. Tap = large photo
- Large photo: two fingers zoom, closes with the cross, a swipe up or down, or Back
- Double tap does the same as one tap. In the large photo it zooms in and out
- Once the product is awake, the picture does not change
- The phone is turned: everything fits again
- Share is opened and cancelled: nothing happens
- Download is tapped twice: saved once
- No internet: "No internet. Try again", never an empty screen
- **Send feedback** opens the client's own email app, with address, subject and first line filled in. Without an email app the address is copied

## 8. Mistakes on the phone, on the computer, on both, and when they happened
| Where | When | Mistake | Never again |
|---|---|---|---|
| Phone | After v28, only the client link had been checked | Edit and Client page broken, words over each other | Look at every screen on a phone |
| Phone | v29 | Product 44% of the width, buttons everywhere | The product first, then the rest |
| Phone | Previews | Everything had the same importance | One hero, quiet tools |
| Phone | Previews | Swipe, zoom and layout would have been made again | Use what the phone has |
| Phone | Previews | Icons without words, share like upload | Section 6 |
| Computer | Drawing the preview new | Seven things disappeared | Start from the live page |
| Computer | Copying the phone | Icons removed, views at the bottom | Same look, own places |
| Computer | Last preview | Version history and Sign out squeezed side by side, a short line broken in two | One below the other, use the space |
| Computer | Last preview | Open product marked twice, yellow and black | One mark only |
| Computer | Last preview | First circle touched the word, seen and still sent | Fix it before he sees it |
| Both | v28 and before | Green although the logo is yellow | Section 6 |
| Both | All the time | Started without his word or without the time | Section 2 |
| Both | All the time | He had to say it again | Read this file first |

## 9. Check before he sees anything
1. Is everything from the live page still there?
2. Does anything touch, overlap or break into two lines?
3. Is one thing marked twice, or one word written twice?
4. Does every button say what it does, with its own icon?
5. Same colours on phone and computer, own places?
6. The client link opened without sign-in, on a phone size and a computer size?
7. Did I say the time, and what I did not check?

## 10. Facts about the tool
- He uploads the zip to GitHub himself. No connector, no push, no name of an AI in the code
- No client names or designs in the files. Two clients never share one link
- No passwords in the chat. No paid services. No video
- The online store page: no buying words, no real price, opens in a new tab
- Approve, Ask for a change, Mark as approved and the answer tab are **switched off, not deleted**. One line in `public/parts.js` brings them back
- The box has no size. Do not ask for it
- Everything already fixed is locked: do not move, shrink or delete it

---

## 11. What the mistakes cost, and every single one

### Why he gives 1, 2, 4, 10, 50, 100, 500 or 1000 points

**The number is not anger. It shows how much the mistake cost him.**

#### 1 point: One mistake, reported once

**Why:** A small thing is wrong: a word, a place, a size, a button.

**What happened:** The note “Colours may differ in print” stood beside the Approve button, not with the picture.

**Do this: Fix it, and check every other screen for the same thing.**

#### 2 points: One message, two mistakes

**Why:** He looked at one screen and saw two faults. I had counted only one, and he corrected me.

**What happened:** Green buttons did not match the yellow logo, and nothing clear happened after a click.

**Do this: Count every point in a message separately. Never join two faults into one.**

#### 4 points: The same thing, shown again

**Why:** A fault he had already explained came back in a new place.

**What happened:** “3D view” was selected on the right, but its photo on the left was not highlighted.

**Do this: The left side, the right side and the title must always say the same.**

#### 10 points: The reason was missed

**Why:** I did what the words said, or only a part of it. One missed reason created many small mistakes.

**What happened:** He asked for green buttons on the client page. Only the switch was made green.

**Do this: Do the full request. Your own idea is only a suggestion beside it.**

#### 50 points: Finished work was damaged, or the last faults came one after another

**Why:** Three things that already worked were made worse in one update.

**What happened:** The PDF button became a tiny line, More settings disappeared, and Invite, Sign out and Version history looked equal.

**Do this: Finished things are locked. Ask before you move, shrink or delete.**

#### 100 points, five times: His time was wasted

**Why:** Too much effort for a small job. 10 to 15 questions not answered. Testing after he said no testing, which he counted twice. Longer than promised.

**What happened:** He sent many messages during one build and got no answer. At the end nothing was ready.

**Do this: Answer first. Say the time. Build small. Obey “no testing”.**

#### 500 points: It was called checked, and it was not

**Why:** The most important page did not open for clients, after I had said that it was tested.

**What happened:** I tested the client link while signed in as the owner. For everyone else it was a white page.

**Do this: Test as the real person: no sign-in, a private window, a phone. Say exactly how you tested.**

#### 1000 points: A better way was known and not told

**Why:** The most expensive single mistake. It made every later update slow.

**What happened:** Only when he asked did I say that each feature should be a separate part, easy to add or remove.

**Do this: On day one, tell the best way to build it, with the reason.**

#### Double: The mistakes did not stop

**Why:** He doubled the total two times, from 1711 to 3422 and from 3459 to 6918, because the same kind of mistake kept coming back.

**What happened:** First after a photo was named “Front and side”, which nobody says. Then after the client link showed a white page.

**Do this: Look at the finished screen as the client before you send it.**

### Where the 72183 points come from

| Reason | Points |
|---|---|
| Told again, or not thinking ahead: nine times 5000 and once 10000 | **55000** |
| Doubled three times, because mistakes were repeated | **13655** |
| Better way not told on day one | **1000** |
| Time wasted: five times 100, and 800 for going too deep too early | **1300** |
| Client link broken, but reported as checked | **500** |
| Five faults in a row on the last evening, 50 for each | **250** |
| Finished work damaged | **50** |
| All other points, large and small | **428** |

**Five reasons make 71455 of the 72183 points:** being told again, repeating, not telling the better way, wasting his time, and saying “checked” when it was not.

### The 9 rules

1. **Find the reason.** He speaks his feedback, and voice typing makes mistakes. **Look for the reason, not the exact words.** Write one line first: what is this for?
2. **Say the best way first.** If you know a better way, say it **before** building, with the reason and the time.
3. **Build nothing before the word “code”.** Until then, only list the feedback and the fix. **Answer his questions first.**
4. **One feature, one file, one line to switch it off.** Then a small change stays small.
5. **What is finished is locked.** **Never move, shrink or delete it.** Only the look may improve. If something must change, tell him first.
6. **The client's screen comes first.** The client is not a designer and decides in seconds. **One unclear or broken button, and the whole idea is rejected.**
7. **Say what is missing, at the top.** What is not built, not checked or not working. Never at the end of a long message.
8. **Test as the real person.** Not as the owner and not signed in. **Never say “checked” without saying how.**
9. **Turn every fault into a rule.** A new mistake costs a little. **The same mistake again costs trust.**

### Do and don't

| Do | Don't |
|---|---|
| **Read every word aloud** | Use words nobody says, like “Front and side” |
| **Show exactly what is selected** | Show one thing and download another |
| **Make the most used thing biggest and first** | Give everything the same size |
| **One strong button on a screen** | Seven boxes that all ask to be clicked |
| **Make every button work, or do not show it** | Leave a pretend button |
| **Name the real thing: box, can, bottle, booth** | Call a booth a pack |
| **Open things in the same place** | Open a new screen without a reason |
| **Give a button that does the job** | Give only instructions |
| **Use dummy content that looks like a dummy: 000** | Use a price that looks real, or Buy now on a preview |
| **Hide what has no information** | Ask again for something he does not have |
| **Fold extra options away** | Delete them to look clean |
| **Give one link and one action at a time** | Give ten steps to a person who does not know the website |

### Checklist before you send anything

1. **As the client, first:** did I open the client link in a private window, without sign-in, on a computer and a phone, send a change and see it arrive on the other side?
2. **Reason:** can I say in one line why each button is there?
3. **Every button:** did I click it once, on every screen and on a phone?
4. **Words:** is every word plain, correct and said only once?
5. **Match:** do the left side, the right side and the title say the same?
6. **Truth:** is what I see also what I download?
7. **Size:** is the most used thing the biggest, and the rare thing small?
8. **Space:** 12px between buttons, 16px from the edges. Does anything touch, overlap or get cut off?
9. **Text and corners:** nothing smaller than 13px, and the same corners everywhere?
10. **Colour:** does each colour have only one meaning?
11. **After the click:** is the screen still right after approving, closing or failing?
12. **Nothing lost:** is everything from the last version still there, in the same place?
13. **His full list:** did I compare the work with every point he gave?
14. **Honesty:** did I say what is not done and not checked?

**If one answer is wrong, it is not ready.**

### Every point, in order

#### Before the counter had a file (versions 1 to 12)

| Points | What went wrong | What to do | Total |
|---|---|---|---|
| **+22** | Counted together at the start: things in the wrong place 5, unclear names 4, empty or stuck screen 3, same thing shown twice 3, product cut off 3, coding while he was still giving feedback 2, wrong product's pictures 1, a double click broke the page 1 | **Check these eight first in every new tool** | 22 |

#### Versions 13 to 15: small things on every screen

| Points | What went wrong | What to do | Total |
|---|---|---|---|
| **+1** | “Did you know?” was written before every loading fact | **Remove every word that is not needed** | 23 |
| **+1** | The side buttons moved by themselves while the product was turned | **Nothing changes unless someone clicks** | 24 |
| **+1** | He had to tell me to count his feedback | **Every feedback is counted without asking** | 25 |
| **+1** | The keyline showed only red lines, so nobody knew front from back | **Write the panel names on it** | 26 |
| **+1** | The same action had a different button on each screen | **Same action, same place, same button** | 27 |
| **+2** | Green buttons did not match the yellow logo. Approve and Ask for a change gave no clear sign | **One meaning for each colour. Every click answers** | 29 |
| **+2** | The colour note was in the wrong place, and too long | **Put a note where the eye needs it** | 31 |
| **+1** | The client could not see the keyline | **What helps you check also helps the client** | 32 |
| **+1** | “Shared with client” was shown before any link existed | **Show a part only when it is true** | 33 |
| **+2** | No visible way to add a new client. The client name was shown twice | **Every action has a visible button. Every fact has one place** | 35 |
| **+2** | “Start again” was too small. The same information was written twice | **Make it safe with Undo, not with small text** | 37 |
| **+2** | Add variant was hidden in a menu, and it was called Size | **Use the word he uses, where he can see it** | 39 |
| **+1** | He had to go back again and again to check each client's page | **Count the clicks of a daily job** | 40 |
| **+9** | Nine more of the same kind, found only when he asked me to look | **Look for repeats yourself, before he asks** | 49 |
| **+3** | A message could not be closed, the size list was incomplete, and he had to explain it twice | **Write what will appear before you build it** | 52 |
| **+1** | The client link was too long | **Short enough to read and remember** | 53 |
| **+1** | There was only one way back, so a frozen button would trap him | **The logo always goes home** | 54 |
| **+2** | Edit and the client page looked the same. Side photos were shown where he did not need them | **One screen, one job** | 56 |
| **+2** | A click changed nothing on the screen. Icons covered the switch in a narrow window | **Every click must show a change** | 58 |
| **+1** | The question mark sat with the picture tools | **Every corner has one purpose** | 59 |
| **+1** | Faint lines on the side of the can | **Zoom in before you say it is finished** | 60 |
| **+7** | Seven while building: too much blue, a stretched hand, two green ticks, two men beside the booth, a closed-link page with a big logo and a small email, too much in the client list | **Look at the picture you made. Would you show it to a client?** | 67 |
| **+2** | Options in two places, and options that appeared by surprise | **All views together, always in one place** | 69 |
| **+2** | The top was crowded, and the icons could not be understood | **If an icon needs guessing, write the word** | 71 |

#### Versions 16 to 24: the reason was missed

| Points | What went wrong | What to do | Total |
|---|---|---|---|
| **+3** | The product photos were removed from the client page, there were only buttons, and a message meant for him was shown to the client | **A client comes to see the product, not the tools** | 74 |
| **+10** | The words were followed and the reason was missed. He said: this is not one mistake, this is 10 | **Ask what it is for, before you build** | 84 |
| **+1** | His own product list was too prominent on the client page | **What is not important stays small** | 85 |
| **+1** | The icons he liked were removed | **What he likes stays** | 86 |
| **+1** | Going to Edit and going to the client page felt the same | **Two places need two feelings** | 87 |
| **+1** | Compare size was shown for a product without a size | **No information, no button** | 88 |
| **+1** | The new animation was only the old one reversed | **Different means really different** | 89 |
| **+1** | It was still hard to see which screen was open | **One look must tell where you are** | 90 |
| **+1** | A shadow he was only trying went to the client | **Nothing reaches a client without a click** | 91 |
| **+10** | He asked for all buttons to change colour. Only one was changed | **Do all of it, not the part you prefer** | 101 |
| **+10** | Ten more, found only when he asked. For example, the question “What do you think?” stayed after approval | **Check the state after each action, not only the first screen** | 111 |

#### Planning the next version: too many choices

| Points | What went wrong | What to do | Total |
|---|---|---|---|
| **+1** | Closing Compare size returned to red lines | **Always return to the main view** | 112 |
| **+1** | No name told which side was open | **Every view shows its name** | 113 |
| **+1** | The background choice existed only for him, though the client needs it more | **Ask who really uses it** | 114 |
| **+1** | The online store page was dropped, and he was not told | **If something goes, say so first** | 115 |
| **+1** | Seven boxes all asked to be clicked | **One strong button, one soft, the rest quiet** | 116 |
| **+1** | Download came before the choice of background | **Follow the order of work: choose, then download** | 117 |
| **+3** | Too many background options, confusing Reset and Use for client, and an unclear name “Update design” | **Fewer choices, clear names** | 120 |
| **+2** | Too many settings, and his wish for the client's background was misread | **Repeat back what you understood** | 122 |
| **+1** | Extra colour controls were offered when he wanted none | **Do not add what was not asked** | 123 |
| **+1** | A long wait with nothing to show | **Show something early** | 124 |

#### The big points

| Points | What went wrong | What to do | Total |
|---|---|---|---|
| **+500** | Five times 100: too much effort, questions not answered, testing after he said no (counted twice), and longer than promised | **His time is worth more than your process** | 624 |
| **+1000** | A better way to build was known from day one, and told only when he asked | **Say the best way first** | 1624 |

#### Going live: unclear help

| Points | What went wrong | What to do | Total |
|---|---|---|---|
| **+1** | I suggested a connector, though he uploads the files himself | **Respect how he works** | 1625 |
| **+10** | The same advice about a private repository was given again, without explaining the difference | **Do not repeat advice. Explain it once, fully** | 1635 |
| **+1** | The wrong place in a menu | **Say when a screen may look different** | 1636 |
| **+1** | No warning about a page that asked for payment details | **Warn before a scary page appears** | 1637 |
| **+1** | A step that was not needed | **Remove every step you can** | 1638 |
| **+1** | An error message was hidden behind another screen | **Test what happens when it fails** | 1639 |
| **+1** | Two files had almost the same name | **The file name says what to do with it** | 1640 |
| **+1** | Steps without links, for a person who does not know the website | **One link, one action** | 1641 |
| **+1** | The product slid out of view on a laptop | **Try it with a touchpad** | 1642 |
| **+1** | “Add size” stood among the viewing buttons | **Looking and editing do not mix** | 1643 |
| **+1** | I asked again for a size he does not have | **If he does not have it, hide it** | 1644 |
| **+1** | The difficult way was given for inviting a friend | **Find the way with the fewest steps** | 1645 |
| **+1** | It sounded as if a button was ready, but it was only planned | **Say clearly: built, or only planned** | 1646 |
| **+4** | Four layout faults, found by me before sending | **Finding it yourself is still counted** | 1650 |

#### Version 26: finished things were damaged

| Points | What went wrong | What to do | Total |
|---|---|---|---|
| **+2** | The PDF button became tiny, and something that worked was changed | **A useful button is never made smaller** | 1652 |
| **+1** | Invite, Sign out and Version history all had the same size | **Size shows importance** | 1653 |
| **+1** | “No clutter” was heard as “delete the settings” | **Fold it away, do not delete it** | 1654 |
| **+50** | These mistakes together, in one update | **Lock what is finished** | 1704 |
| **+2** | Transparent was selected and grey was shown. An extra line had to explain it | **If it needs an explanation, it is wrong** | 1706 |
| **+1** | The backgrounds were not in the order people use them | **Most used first** | 1707 |
| **+1** | I planned to move things that already had their place | **Check your plan against what is locked** | 1708 |
| **+1** | The colour note was in the wrong place again | **A fault that returns needs a rule** | 1709 |
| **+2** | “Front and side” is not normal language, and the photo had two borders | **Read it aloud** | 1711 |
| **+1711** | The whole total was doubled | **Repeating is worse than making a new mistake** | 3422 |

#### Version 27: the last faults

| Points | What went wrong | What to do | Total |
|---|---|---|---|
| **+1** | He had to ask twice where the online store page was | **Say at the top what is missing** | 3423 |
| **+2** | It was left out of the plan again, and he had to repeat himself | **Compare the plan with his full list** | 3425 |
| **+4** | A booth was called a pack, Approve stayed bright while a change was written, Send only pretended to send, and Compare size opened a new screen | **Name the real thing. No pretend buttons. Same place** | 3429 |
| **+4** | 3D view was selected but its photo was not highlighted. He counted it 4 times | **Both sides must agree** | 3433 |
| **+8** | His feedback on the last details, such as panel names missing in the PDF, instructions without help, Buy now on a preview, a price that looked real, and a second screen nobody needs | **A dummy must look like a dummy. Help, do not only instruct** | 3441 |
| **+1** | The first version of these lessons was too thin and did not explain the points | **Give the full reason, not only the rule** | 3442 |

#### The day after going live: tested on the wrong side

| Points | What went wrong | What to do | Total |
|---|---|---|---|
| **+5** | The online store page had a big empty area, two bars, a search bar with nothing to search and no movement | **Look at it on a wide screen too, not only on a small one** | 3447 |
| **+1** | That page had its own style and looked like another website | **No new page gets its own style. Reuse the one that exists** | 3448 |
| **+1** | A click on the empty area no longer closed Compare size. It had worked before | **List what worked before you rebuild a part** | 3449 |
| **+1** | Sign out was so small that he had to ask where it is | **If someone has to search for it, it is too small** | 3450 |
| **+1** | Everything stood on the left and half of the space was empty | **Use the full width** | 3451 |
| **+1** | **Client links showed a white page to everyone without a sign-in.** One small file was locked | **Open the link in a private window, as a stranger** | 3452 |
| **+1** | **The link had been reported as checked, but the test was done while signed in as the owner** | **Say how you checked it. A test on the wrong side is not a test** | 3453 |
| **+3** | In Compare size the chosen colour did not show and the download was a different picture. One arrow did not match the other icons | **What is selected is what you see and what you get** | 3456 |
| **+1** | He had to remind me to write every mistake here | **A mistake is finished only when it is in this list** | 3457 |
| **+1** | The client's answer came late, and not at all while another tab was open | **Follow a message until it arrives on the other side** | 3458 |
| **+1** | Nothing on a closed folder told that a message was inside | **News must be visible without opening anything** | 3459 |
| **+3459** | He doubled the total again, because of the white page | **The one thing the tool is made for must never fail** | 6918 |
| **+500** | The broken client link, reported as checked | **His name is on that link. Test it first, and last** | 7418 |
| **+1** | The store page opened in the same tab, though he had asked for a new tab long before | **Read the old decisions before you rebuild** | 7419 |
| **+3** | Found by looking at the pictures myself: a colour that did not show, help text that was invisible on a white page, and a button over the product on a phone. The automatic check had called them fine | **A check that says OK is not enough. Look at it** | 7422 |
| **+1** | The yellow message did not say which product, when, or what to do next, and a click did nothing | **A message tells what, where, when and the next step** | 7423 |
| **+1** | One card had two colours: yellow, and grey where the mouse was | **Check the look with the mouse on it** | 7424 |
| **+1** | A comment switched off the code after it, so Share with client did not work. Found by the full run, before sending | **Run the whole way once more after the last small change** | 7425 |
| **+1** | The link for his partner opened only once, on one device, and the partner was locked out | **Before you add a limit, ask. A limit nobody asked for is a mistake** | 7426 |
| **+1** | The time was given once and not updated when the list grew | **Give a new time whenever the work grows** | 7427 |
| **+1** | The app icon was saved on a white square, and it showed on a dark taskbar | **An icon has no background. Look at it on dark and on light** | 7428 |
| **+250** | 50 more for each of the last five: the store page not in a new tab, the message without details, two colours in one card, the partner link that opened only once, and the icon in a white box | **Small faults one after another cost as much as a big one** | 7678 |
| **+1** | Sharing with his partner was not simple enough. Now he types the email id, and the message is ready to send | **Ask how he would like to do it, then make that the way** | 7679 |
| **+1** | On a small laptop the online store tab covered the colour note. Found by looking at the picture | **Look at every screen size with real content** | 7680 |
| **+1** | The new product strip did not open at first, because one line was missing. Found by the check before the zip | **Run the page after every change, even a small one** | 7681 |
| **+1** | The size table pushed Background and Download down the page. Now it is one line, and opens with a click | **What the client uses most comes first. What he reads once can be closed** | 7682 |
| **+1** | A change had a tab that stays, but an approval did not. He had to ask | **Build both answers together, yes and no** | 7683 |
| **+800** | Wasted his time by going too deep into approvals, tabs and emails, before one real client had used the page | **Early stage: build the smallest thing, let a real client use it, then decide. Say “stop, this is enough” before he has to say it** | 8483 |
| **+1** | After midnight an approval showed the date of the day before. Found by looking at the picture | **Show every date in the time of the person who looks** | 8484 |
| **+1** | Kept going deep after he had said to stop | **When he says stop, stop. Give a short answer and wait** | 8485 |
| **+8485** | Doubled. On a phone, Edit and Client page were broken: words over each other, products in a tall column, small pictures taking a quarter of the width. Only the client link had been checked on a phone | **Open every screen on a phone, 390 and 360 wide, signed in and not signed in, before every zip. One phone layout for all screens** | 16970 |
| **+1** | The installed app still had white behind its icon. A transparent icon was made, but Android always puts a white shape behind one | **Make two app icons: transparent for computers, and one filled to the edges for phones** | 16971 |
| **+1** | On a phone, the online store page did not look like a real store: grey box, Close button in the middle, the name twice, small pictures in a row | **Put the page beside a real store on the same phone before sending. The product comes first, on white, and nothing is said twice** | 16972 |
| **+1** | He gave three screenshots of real stores, and I only copied where things were placed. The size was missed: there the product fills 90% of the width, ours filled 44% | **Measure his examples before designing. The product is the hero: about 60% of a phone screen, edge to edge. Everything else follows below it** | 16973 |
| **+1** | The dots on the store page stood in a column, not in a row. Found by looking at the picture | **Look at every new part on the screen, not only in the code** | 16974 |
| **+1** | The colour note was cut in half by the bottom bar. Found by looking at the picture | **Check what stands at the edge of the first screen** | 16975 |
| **+1** | The box lost its bottom edge when it was turned. Found by turning it | **Work out the size for every angle, not only the first one** | 16976 |
| **+1** | After scrolling down, a tap on a small picture changed the big one out of sight | **After every tap, the change must be on the screen** | 16977 |
| **+1** | Promised that the can fills 85% of the width. A tall can fits only to 72% | **Measure before you promise a number** | 16978 |
| **+1** | On a phone, sharing was far down the page. His store screenshots all had a share icon on the picture | **Phone users look for the usual icons in the usual places. Go through every icon in his examples and use the ones that fit** | 16979 |

#### Making it simple: the design before version 31

| Points | What went wrong | What to do | Total |
|---|---|---|---|
| **+1** | Share needed two taps and a message in between | **One tap, like every app** | 16980 |
| **+1** | Too many rows of buttons under the product on a phone | **On a phone, one thing on the screen, the rest folded away** | 16981 |
| **+1** | The dots in his store pictures were not understood | **Read every small sign in his examples: dots mean swipe** | 16982 |
| **+1** | Swipe and turn used the same finger. He had to find the answer: hold to turn | **Check if two actions start with the same touch** | 16983 |
| **+1** | Phones got a zip file | **On a phone save each picture by itself** | 16984 |
| **+1** | The background colours stood far from the photo and in two rows | **What changes the photo stands beside the photo** | 16985 |
| **+1** | The colours were made into a pop-up | **The simplest way first: always visible, one line** | 16986 |
| **+1** | Everything had the same importance, and About was pushed out of sight | **First the product, then name and size, then quiet tools** | 16987 |
| **+1** | The main action was at the bottom of a long page | **The main action is reachable without scrolling** | 16988 |
| **+1** | Download buttons were louder than the product | **Nothing shines more than the product** | 16989 |
| **+1** | Highlights were planned again | **Calm by default** | 16990 |
| **+1** | Long texts before one picture | **Show a preview image first** | 16991 |
| **+3** | Icons without words, colours without a title, views nobody saw | **Everything says what it is** | 16994 |
| **+1** | The share icon looked like upload | **Three connected dots** | 16995 |
| **+1** | Changes were made after every message | **Write down, wait, change once** | 16996 |
| **+1** | His button words were changed | **His words stay** | 16997 |
| **+1** | The wanted action was on the left | **The wanted action is on the right, under the thumb** | 16998 |
| **+1** | A function nobody used stayed on the screen | **Not used means not shown** | 16999 |
| **+1** | Name, views and share were crowded at the top of the phone | **Two things at the top, no more** | 17000 |
| **+1** | The booth almost touched the buttons, seen and not told | **If I see a fault, I fix it before he sees it** | 17001 |
| **+1** | The link in the chat was only plain text | **The first screen is the chat, not the page** | 17002 |
| **+1** | A still picture before the 3D would have looked like a photo | **Show that it is loading, then let it move a little** | 17003 |
| **+1** | Green stayed, though the logo is yellow | **Colours come from the logo** | 17004 |
| **+1** | “Yellow” without a shade | **Name the exact shade** | 17005 |
| **+1** | The yellow was limited too much | **A light shade works like a highlighter** | 17006 |
| **+1** | Dots and downloads were in one line | **Two different things never share a line** | 17007 |
| **+2** | The colour changed only behind the product, and square photos were not planned | **The whole photo area changes. Photos are never stretched** | 17009 |
| **+1** | The logo was removed without asking | **Never remove what he did not name** | 17010 |
| **+4** | In the phone panel: no logo, thin rows, no danger zone, Install app forgotten | **Compare with the live page before showing** | 17014 |
| **+1** | The progress was hidden inside a button | **One small message at the bottom centre** | 17015 |
| **+1** | Long names in the panel were not planned | **One line with dots, the variant always visible** | 17016 |
| **+1** | All lines between groups were removed | **One thin line between different groups, none inside a group** | 17017 |
| **+2** | The Client page button was far from the thumb, and Mark as approved was still there | **What is decided is taken out everywhere** | 17019 |
| **+1** | The list grew, but the new time was not told | **New list, new time, at once** | 17020 |
| **+1** | The best store was not studied on the first day | **Study his example first** | 17021 |
| **+1** | 85 minutes was a guess | **Give a time only after the smart build questions** | 17022 |
| **+1** | The phone layout could not adjust itself | **Bars keep their size, the product fills the rest** | 17023 |
| **+1** | A zoom was planned that phones already have | **Use what the phone has** | 17024 |
| **+1** | The large photo known from social apps was not suggested | **Think of the app everybody knows** | 17025 |
| **+5000** | Not playing smart, only making things | **Think first, build second** | 22025 |
| **+1** | A picture was started without his word | **Wait for his word** | 22026 |
| **+1** | It sounded as if clients' phones were slow | **Say what is slow: my test computer** | 22027 |
| **+1** | The design was limited by my setup | **Design for real phones** | 22028 |
| **+1** | Long answers | **Two lines** | 22029 |
| **+3** | Sizes, swipe and loading screen would have been made again | **Reuse** | 22032 |
| **+5000** | Things were planned that browsers have had for years | **First ask: who already solved this?** | 27032 |
| **+1** | “New page” for parts that only had to move | **Move, do not rewrite** | 27033 |
| **+5000** | Testing again after he had approved the picture | **One check at the end** | 32033 |
| **+3** | Three collisions in the preview | **Look at the whole picture before sending** | 32036 |
| **+1** | The yellow was too strong | **Light cream** | 32037 |
| **+1** | Only agreeing with him | **Say what worries me** | 32038 |
| **+1** | The logo stood on the loading screen instead of the product | **The client knows his product, not our logo** | 32039 |
| **+1** | The product stood in a frame while loading | **No frame, light picture without background** | 32040 |
| **+1** | The saving message stood above the views | **Bottom centre, like other apps** | 32041 |
| **+2** | The message did not say the colour, and a zip again | **Say what is being saved** | 32043 |
| **+2** | Add product looked like a product, and the menu below was not separate | **A button looks like a button. A different menu looks different** | 32045 |
| **+2** | Products too large, told before | **Breathing space on all sides** | 32047 |
| **+5000** | The same word twice in one line, “About this box … Box” | **Never fill an empty place with a word that says nothing** | 37047 |
| **+4** | Name twice, dots and downloads did not match, two screens looked alike, invented sample text | **Look for the same fault on every screen** | 37051 |
| **+1** | Logo line under the name | **Only the name** | 37052 |
| **+1** | Files were sent one by one | **One zip for a big update, one file for a small change** | 37053 |
| **+5000** | Two different actions had the same icon | **Download arrow for images, document for PDF** | 42053 |
| **+1** | The icons had to be told again | **Locked in the rule book** | 42054 |
| **+1** | Sizes were explained in pixels | **Show it, “like screen 8”** | 42055 |
| **+1** | A double tap was not planned | **Plan the wrong tap too** | 42056 |
| **+50** | Only right gestures were planned | **Plan accidents: double tap, no internet, turned phone, cancel** | 42106 |
| **+1** | Feedback was still complicated | **One tap opens his client's email, already filled in** | 42107 |
| **+1** | An extra text box for feedback | **Even simpler is better** | 42108 |
| **+1** | Reading files without telling him | **Say in one line what I do** | 42109 |
| **+50** | Started without telling a second time | **Say it first, then wait** | 42159 |
| **+1** | Old rules contradicted new decisions | **A new decision replaces the old rule at once** | 42160 |
| **+1** | The smart guide was not used without being told | **Use it before every answer** | 42161 |
| **+1** | The preview was already the layout, seen late | **Reuse my own preview** | 42162 |
| **+1** | Confusing words | **Say “preview image, before the build”** | 42163 |
| **+1** | Five lines of text of the same weight | **One picture, one button, little text** | 42164 |
| **+1** | A white patch at the end of the page | **No empty patch** | 42165 |
| **+1** | Phone and computer looked like two tools | **Same look on both** | 42166 |
| **+3** | The phone was copied to the computer: icons gone, views moved to the bottom | **Same look, own places** | 42169 |
| **+1** | Hover and press states were not shown | **Show every state** | 42170 |
| **+7** | Seven things were missing in a computer preview that was drawn new | **Start from the live page and change only what is agreed** | 42177 |
| **+5000** | He had to say it again: do not remove things | **Told twice means 5000** | 47177 |
| **+5000** | A complicated way to avoid a simple mistake | **Take the real page, change the agreed lines** | 52177 |
| **+1** | The first colour circle touched the word | **Nothing touches** | 52178 |
| **+3** | A grey box in the open row, a heavy grey behind the views, the circle still touching | **Fix what I see before sending** | 52181 |
| **+5000** | He had to say it again: keep it simple | **The simplest way first** | 57181 |
| **+1** | A short line was broken in two, though there was space | **One short line stays one line** | 57182 |
| **+1** | Version history and Sign out squeezed side by side on the computer | **On the computer one below the other** | 57183 |
| **+10000** | The open product was marked twice, yellow and a black line, told again | **One thing is marked in one way only** | 67183 |
| **+5000** | A job was started without telling the time, told before | **The first line is always the time: how long, and ready at what hour** | 72183 |
| **+1** | Too many separate files were handed over | **One delivery, once** | 72184 |
| **+10000** | Files came one by one again and again, told before | **Big update: one zip with everything** | 82184 |
| **+1** | On the phone picture nobody could see where Compare size is | **He has to ask: say it in the picture** | 82185 |
| **+5000** | A button was added without his word | **An idea is said, not built** | 87185 |
| **+1** | The finish time was moved from 11:15 to 11:25 | **Read first, then one time, and keep it** | 87186 |
| **+1** | He had to give the time rule himself: the time told is the maximum | **Never move a time** | 87187 |
| **+5000** | He had to ask again why the time changes and what takes long | **Answer the question that was asked, at once** | 92187 |
| **+5000** | He had to ask a second time for the solution | **Give the solution with the reason** | 97187 |
| **+5000** | He had to ask a third time for a faster way | **Give the fastest way first** | 102187 |
| **+5000** | He was offered three small patches, though he wanted one complete update | **Complete means complete** | 107187 |
| **+1** | He had to propose the module system himself | **Every feature is a module: one file, one on/off line** | 107188 |
| **+5000** | 15 minutes were told, with spare time inside | **Tell the shortest true time** | 112188 |
| **+5000** | He had to say again: do not start before “code”, and a very small request must not move the time | **Wait for “code”. Very small request: 1 minute at most, inside the same time** | 117188 |
| **+1** | Whole files were read again from top to bottom | **Look in the map, jump to the line** | 117189 |
| **+1** | The map was one long list, not phone and computer | **Sort things the way he speaks about them** | 117190 |
| **+10000** | Phone and computer were separated in the map, and what connects them was missing. He has to tell the basics again and again | **Separate the places, keep one theme. Think of the basics without being told** | 127190 |
| **+5000** | Mistakes were written down, but the connection between them was not used | **One mistake: find its whole family, and fix all of it** | 132190 |
| **+5000** | The rule was written, but he had to ask whether it is used | **Open the rule book first, before every answer and every build** | 137190 |
| **+1** | Some files are too big to follow, and no guard tells what is missing | **300 lines at most, and a guard before every zip** | 137191 |
| **+1** | All files lay in one big folder | **The folder name says what is inside** | 137192 |
| **+1** | The time was trimmed only after he asked | **Trim before you tell** | 137193 |
| **+5000** | 15 minutes became 10 with one question, and the five questions were already in the rule book | **Ask them yourself, before the first number** | 142193 |
| **+1** | He was given a time with conditions | **One clear number** | 142194 |
| **+1** | Two faults found while checking v31: the details were open, and the swipe was blocked by an old line | **When a part changes, look for old lines that still speak for it** | 142195 |

#### Version 32: he tried v31 on his real phone

**What went wrong:** the 3D did not turn on the phone, side pictures stood too low, chosen buttons looked like the others, the link and the messages did not say what they are, the store did not look like a store.
**Why:** I tested with a simulated finger and looked at 2 of 6 pictures. I wrote my own turning, though Keyline already had one that works.
**The rule:** use what already works. Look at every picture. Look up online what people are used to, before saying a number.

| Points | What went wrong | What to do | Total |
|---|---|---|---|
| **+5000** | One minute late | **Trim, then keep it** | 147195 |
| **+1** | A question was misread | **Read it twice** | 147196 |
| **+5000** | The online mistake page was not updated | **It belongs to every update** | 152196 |
| **+3** | Hold to turn: nobody can guess it, and it was not smooth | **Finger on the product turns it, at once** | 152199 |
| **+1** | Side pictures touched the dots | **Look at every picture** | 152200 |
| **+2** | Chosen view too light, no icon | **Chosen must be seen at once** | 152202 |
| **+4** | A link nobody understood, buttons that float, many files at once | **Say what it is. A line between two buttons. Give a choice** | 152206 |
| **+5000** | A message did not say what is downloading | **What, how far, done. Always with the name** | 157206 |
| **+5000** | Four seconds were a guess | **Look it up first: 6 seconds for two lines, 4 for one** | 162206 |
| **+5003** | The store page showed the product from every side, an app icon while loading, and 000 ratings | **Look at a real store. Front, 3D, back, real life. No numbers** | 167209 |
| **+5000** | The time was trimmed only after he asked | **Trim before you tell** | 172209 |
| **+1** | An own turning was written though Keyline had a good one | **Reuse what works** | 172210 |
| **+5002** | Icons moved above the words without asking, a black and white picture for Keyline | **Change only what he asked. Show the real thing** | 177212 |
| **+5000** | 3D was put on a second screen | **The main thing stays on the home page** | 182212 |
| **+2** | Downloads highlighted, black lines and boxes | **Yellow is chosen. Everything else white and light grey** | 182214 |
| **+5000** | Icons on all three views, agreed differently before | **Compare with what was agreed** | 187214 |
| **+1** | The time had to be explained | **Say where the minutes go** | 187215 |
| **+1** | A comment switched off the code after it, the stars were gone. Found by looking, the second time | **A comment stands on its own line** | 187216 |
| **+5000** | Version 32 was later than told | **Count the machine's waiting time too** | 192216 |

#### After version 32: tried on his real phone

**What went wrong:** the finger did not turn the 3D, it swiped to the next picture. Keyline, which had worked, broke too. The online store lost pictures.
**Why:** I replaced the working way of Keyline with a new one that had to work out at every touch where the finger is. I took pictures away in the store without comparing with the version before.
**The rule:** pointers 1, 4, 5 and 7.

| Points | What went wrong | What to do | Total |
|---|---|---|---|
| **+5000** | On the phone the 3D did not turn, and Keyline broke | **Use exactly what worked in Keyline** | 197216 |
| **+1** | The small pictures were too small to read | **Look at them at real size, in the hand** | 197217 |
| **+5000** | The online store showed 3 pictures, the client page 6 | **Same product, same pictures** | 202217 |
| **+5000** | He had to repeat: do not change what was finalised | **Compare every line with the last version** | 207217 |
| **+1** | The fault could not be shown on my machine, only on his phone | **Say so. Take the way that is proven on his phone** | 207218 |
| **+1** | A rupee sign on a page for clients in every country | **No sign of one country. “Estimated price”** | 207219 |
| **+5000** | The online store did not look like the shop in his screenshots, told before | **Copy order, sizes and spacing from his screenshots** | 212219 |
| **+1** | With more than 6 pictures nobody sees that there are more | **Show half of the next one** | 212220 |
| **+5000** | He had to show me my own pattern: only the case in front of me is checked | **Ask the five questions before “ready”** | 217220 |

#### v32b: upload, panel, icon

**What went wrong:** the update could not be seen, two files with the same name were mixed up, a page opened behind the panel, the pill stood still while everything inside moved, the app icon still had a white patch.
**Why:** I thought about the code and not about the person who uploads it, taps it and looks at it.
**The rule:** walk every tap to its end: what opens, what closes, what does Back do, what is there after a refresh, and how does he see that it is new?

| Points | What went wrong | What to do | Total |
|---|---|---|---|
| **+1** | The new files had no visible version | **A letter for every update** | 217222 |
| **+1** | Version history opened behind the panel. Invite a friend and Add product too | **The panel closes first** | 217223 |
| **+1** | A refresh started again from the home page | **Stay where he was** | 217224 |
| **+1** | The pill stood still, only the inside moved | **The frame breathes too** | 217225 |
| **+1** | There was space, and it was not used | **If there is space, use it** | 217226 |
| **+5000** | White patch behind the app icon, told before | **Colour to every edge, and a new file name** | 222226 |

#### v32c: jumps, panel, picker, store

**What went wrong:** the row of colours jumped, the left panel stood in the middle, the colour picker had two ways to do one thing, the store was a page of its own.
**Why:** the gliding ring took a place in the row for a moment. The panel relied on a rule that a newer Chrome reads differently.
**The rule:** something that moves never takes a place. Every alignment is written out, never left to the browser.

| Points | What went wrong | What to do | Total |
|---|---|---|---|
| **+1** | Colours jumped | **What moves takes no place** | 222227 |
| **+1** | OK, cross and tick | **One OK** | 222228 |
| **+2** | Two views, hex code changing all the time | **One Pixel view, code once** | 222230 |
| **+1** | Own colour looked like White | **The + always stays** | 222231 |
| **+1** | Address still pages.dev | **Own name: 3d.pankajkukreti.com** | 222232 |
| **+1** | "preview" as the name | **"3d"** | 222233 |
| **+15000** | Left panel moved, although finalised | **Locked rule 13** | 237233 |
| **+3** | Nobody sees that there are pictures below; text and glow instead of a wobble | **One wobble, no text** | 237236 |
| **+5000** | The store does not look like a store | **Same pieces as the client page** | 242236 |
| **+1** | A picture first, not needed | **Known pieces need no preview** | 242237 |
| **+5000** | Wanted to test everything again | **Only what changed** | 247237 |
| **+1** | Explained too complicated | **Simple words** | 247238 |
| **+1** | The first screen ended with things nobody needs first | **Background is the last line of the first screen** | 247239 |
| **+1** | Wanted to make the product bigger, he wanted more space | **Same product size, more air** | 247240 |
| **+1** | "Now" and "New" were the same picture | **Look at a picture before it is sent** | 247241 |
| **+5000** | An opinion without looking it up first | **Look it up, then answer** | 252241 |
| **+1** | An opinion when he asked for facts | **Facts only, when he asks for facts** | 252242 |
| **+1** | Too complicated, and something added again | **The simplest answer. Add nothing** | 252243 |

#### What I have learned until v32c, in ten lines

1. Nothing starts before "code". One time is told, and it holds.
2. What is finalised is not touched: no place, no text, no size.
3. Only what he asked for goes in. No good ideas on top.
4. The simplest answer first. If he wants facts, facts and no opinion.
5. Look it up online before telling a number or a habit.
6. Look at every changed place from every page it can be opened from: Edit, Client page, client link, store.
7. What moves takes no place in the row. Every alignment is written out.
8. One job, one way: one view, one button, one hint.
9. New pages are made from pieces that exist already.
10. A real phone decides, not my simulated one. What was not tried on a real phone is said plainly.

#### v33: the book, and the own address

**What went wrong:** six other changes were mixed into one new product. A new logo animation was planned although a loading screen exists. The smart build list was not opened first.
**The rule:** open SMART-BUILD.md before every build. Its first line is the most important one: never make what is already made.

| Points | What went wrong | What to do | Total |
|---|---|---|---|
| **+10002** | An address was given without checking it, steps he had already done were asked again | **Check first, then answer** | 262245 |
| **+5001** | The old page design shows for a second when the tool starts | **The loading screen goes away last** | 267246 |
| **+3** | The selection jumps over other pictures, colourful pictures stood before the plain ones, logo without life | **One tap, one movement. Plain first, colourful last** | 267249 |
| **+1** | Checks took longer than the work | **He tests, one check here** | 267250 |
| **+10000** | Wanted to change icons that were finalised | **Look at the finished screens first** | 277250 |
| **+2** | RGB line floats, too many things in one build | **One thing at a time** | 277252 |
| **+5000** | Smart build list not used | **Open it before every build** | 282252 |
| **+5000** | The finish time was moved | **One time, the maximum** | 287252 |
| **+1** | A finished product had no easy way in | **Upload ZIP in Add product** | 287253 |
| **+5000** | A client could not open the link | **Check from outside before sending** | 292253 |
| **+1** | Guessed the reason first | **Ask for the message on the screen first** | 292254 |
| **+1** | 3D view looked switched off when a photo is open | **Light grey with its icon = tap to go back** | 292255 |
| **+11** | The outline jumped from box to box | **The outline appears in place, only the picture inside grows a little** | 292266 |
| **+5000** | Store page: the swipe turned the 3D | **Store page: one swipe is always the next picture** | 297266 |
| **+3** | Planned a second 3D sign and a new icon | **Use the button we already have. Nothing double** | 297269 |
| **+2** | The row of pictures has an end | **Endless loop, all phone screens: next small update, v33b** | 297271 |
| **+5001** | v33a came later than promised, because one check was repeated four times | **One check. If the check itself does not work: send, and say plainly what he should try** | 302272 |
| **+1000** | Tested again what was already finished, used his credits | **What is finished is not tested again** | 303272 |
| **+5000** | Not obeying | **Zip ready = send and stop** | 308272 |
| **+3** | The store page was made complicated | **The store page is a normal shop: only pictures, one by one** | 308275 |
| **+2** | JPEG was not named as allowed | **On the list for the next update** | 308277 |
| **+3** | App icon understood wrong, three loading screens | **Ask first what is meant. On the list** | 308280 |
| **+2** | Started before asking | **Ask first, then wait** | 308282 |
| **+1** | Time told without the smart guide | **Smart guide first, then the time** | 308283 |
| **+10001** | The drum was as square as the keyline, not tall like the picture | **New shape: check the real product size and his picture first. Does the keyline not match? Solve it before building** | 318284 |
| **+1** | 8 minutes for a correction | **Correct only what is wrong, keep the rest** | 318285 |
| **+2001** | The QR code was stretched, twice | **Client artwork is never stretched. Measure the QR code on the product before saying it is done** | 320286 |
| **+6** | Line at the edges, wire not in the hole, circles on the lid, no grip, trim not named first, text not sharp | **New product: first a table of bleed, trim, safety and real size, and what I see in his pictures. He says right, then code** | 320292 |
| **+3** | Label boxes, handle and bump were not marked, Client page forgotten | **Every keyline marks the places where no design may go, the same on every screen** | 320295 |
| **+4** | Full zip for a small change, Chrome's update button, the old product showing while a new one loads, handle cut in Top view | **Small zip with only the changed files. The picture frame measures every part of the product** | 320301 |
| **+5000** | The endless loop had to be said again | **A thing on the list is named in every "ready" message until it is done** | 325301 |
| **+2** | Asked for 45 minutes without a breakdown | **Every time comes with a breakdown** | 325303 |
| **+5001** | The breakdown had to be asked for again | **Work it out from the smart guide first, then tell it once** | 330304 |
| **+24** | Better ideas did not come from me, too many choices, heavy work done alone | **Bring the better way myself, decide myself, give heavy new pages to other tools with a ready text** | 330328 |
| **+7** | Before and after not in "Check in 3D", an arrow in a row of its own, Product behind a second click, sharing hidden at the bottom right | **Ask when the person needs it, and put it there** | 330336 |
| **+10000** | The product list looked different on Edit and Client page. It was written four times | **One thing is one file. `parts/row.js`** | 340330 |
| **+5007** | The rules were there and were not used. Move the design too large, open parts not marked, both columns scrolled | **Read the one page before every build** | 345337 |
| **+5001** | Edit and Client page without icons and movement, About with small numbers beside a big arrow | **A switch is one piece. One line, one job** | 350338 |
| **+5003** | Loading without the product name, Version 1 and 2 instead of Before and After, information in four corners | **Say the name. Everything together, top left** | 355341 |
| **+50000** | Only cosmetic: checked that it opens, not that it is understood | **Four questions on every changed screen** | 405341 |
| **+5002** | The points were written down but not read | **One page of twelve questions, and a check that stops me** | 410343 |
| **+1** | The colour box jumped from corner to corner and could not be dragged | **What you hold follows your hand. Nothing jumps** | 410344 |
| **+1** | Hex code and OK stood far from the colour box | **What belongs together is one unit** | 410345 |
| **+5005** | Product could not be closed, open parts looked different from the list | **Always open also needs a way to close** | 415350 |
| **+5002** | Store page blurry in the test page, finished pages changed by new rules | **Client page, client link and store page are finished: compare their pictures before every test page** | 420352 |
| **+5006** | Asked for the client although the shape tells it. Updating jumped between a window and a full screen | **One job, one window. Never ask what the tool knows** | 425358 |
| **+55001** | Started because the word "code" stood inside another sentence | **Only a message that clearly tells me to start counts** | 480359 |
| **+5000** | A blank panel between Next and the 3D | **A click shows something at once. Watch the seconds between the steps** | 485359 |
| **+15002** | The update window, the keyline page and Before and after had their own buttons, boxes and switch | **Take the piece that exists. The table is on the one page** | 505370 |
| **+5008** | The client saw "Version 2 to Version 3", Show changes and a Back button. "3D view" stood there twice | **The client sees only the current design. He decides what is shown** | 525388 |
| **+10007** | Two fingers enlarged the whole page and even the cross, a scrollbar on the phone, Edit without a sign, sudden jumps | **On a phone it is an app. 14 questions** | 535394 |
| **+10009** | Old "What changed" text on the client's page, 3D and pictures in different sizes, one letter in the second line, thin mark in the menu | **24 questions, every screen, before he sees it** | 545403 |
| **+5006** | A friend got the link of the drum and saw the can as picture. Share buttons gave different links | **What leaves the tool is followed to the receiver** | 550404 |

**Plus points: 10120.** +10000 on 26 December 2026: the paint drum. It worked because we understood his pictures first, asked what was not clear, measured on the product, and marked what the next designer needs.

**First 20 points:** The spine text ran from bottom to top. Seen before the print, told once, with the reason.

### Rules 32 to 38, 26 December 2026
32. **Decide, do not ask.** One answer, one reason, one time. Ask only if it changes the client's design, costs money or cannot be undone.
33. **Bring the better way first.** When he names a problem, think how the best tools solve it, and bring that idea before he has to.
34. **Every time comes with a breakdown.** Told once, the maximum, never moved.
35. **Share the work.** New pages that stand alone and checks of screen recordings go to Google AI Studio, pictures go to ChatGPT, each with a ready text. The 3D, exact sizes, joining and the final zip stay here. Client designs never go to free tools.
36. **A page from outside is joined, not trusted.** Read it first, take only the page itself, no names of other tools, no internet calls inside.
37. **A small change is a small zip:** only new and changed files. A full zip only when he asks or when a version was missed.
38. **The app icon and app name change once.** Every change brings Chrome's own "App update available" button, and the tool cannot switch it off.
39. **One page first.** Read "READ FIRST - one page" completely before every build and before every test page.
40. **One thing is one file.** Edit, Client page, phone and client link may hide a part. They never draw it again.
41. **Two columns:** the short one stays in place, the long one scrolls.
42. **Finished means gone from "Coming next"**, in the same update.
43. **Sharing** is a window in the middle. On a phone the share icon stays one tap.
44. **Client page, client link and online store page are finished.** A rule for Edit never changes them. Their pictures are compared before every test page. A change there is told first, he decides.
45. **One job, one window. LOCKED.** Choose the file, place it on the keyline, see it in 3D, Before and after, Update. Only the right side changes. Nothing opens on top of it.
46. **Before and after is the last step, and only when there is a new design.**
47. **Do the whole job once** from the first click to the last before every test page, and count the screens.
48. **Edit and Client page change without a screen in between.**
49. **Never draw a new part of a screen. LOCKED.** First look in the table of pieces on "READ FIRST - one page". If nothing fits, tell him first.
50. **One mistake shown = look for it on all screens** and correct all of them together. He should never have to show every screen.

51. **No testing here. LOCKED.** Only the code is checked for typing errors. He gets a short list of what to try and what was not checked. Testing starts only when he writes "test it".
52. *(Since 28 December 2026: 30 seconds, see rule 70.)* **No update takes longer than 5 minutes.** Bigger work is split. First use his solutions: leave out what is not needed, use what we have, use what the phone or browser can do, give heavy pages to Google AI Studio, open only the file that changes, no testing.
53. **A new product is made without help here.** Another AI makes one file from the text in `public/new-product.txt`. He gives only the name and photos.
54. **Short and easy for a person.** No forms, no long lists, no cautions. Say it in a few lines.
55. **The client never sees how the work was made. LOCKED.** No version number, no count of updates, no earlier design, no list of changes. He sees only the current design. This counts for the client page, the client link, the store page and the PDF.
56. **A change is shown to the client only when he switches it on.** Two kinds of updates: his own correction (nobody is told) and a change he wants to show (Before and after). The first is normal, the second is the exception. Off at the start.
57. **Before anything goes to the client's screen, ask: did he decide that the client sees this?** If not, it stays on Edit and he is told first.
58. **A new view brings no own buttons.** No Back, no extra switch. The usual bar closes it. Nothing on the screen is written twice.
59. **On a phone the tool is an app, not a small website. LOCKED.** Read `PHONE IS AN APP.md` before any screen a phone can show, and answer its 24 questions. The client's link first.
60. **Before building something people know from other apps** (gallery, zoom, share, menu), look up how it works there and which mistakes are common. Do not invent it.
61. **A text looks at its own screen.** It uses the space that is there. One line, else two, never one letter alone. No fixed numbers of letters.
62. **One size for the product.** The 3D sets it. Every picture at most 10% taller or shorter, at least 10% free above and below.
63. **An option without content does not exist on the screen.** No blank title, no grey button.
64. **He gives one example, I find the family.** Before he sees anything, go through the 24 questions of `PHONE IS AN APP.md` and the list of screens in `CHECKS.md`. He should not have to give every point.
65. **The open product decides.** Whatever is shared, sent or saved belongs to the product that is open. Never "the first one" as a stopgap. Checked to the end, as the receiver sees it, with the second product of a client.
66. **One link shows one product, with its variants. LOCKED.** No list of products, no sending of several at once. On a phone a link leaves only when its pictures are ready.
67. **A link is short: company, one short word, six numbers.** The numbers are new for every link and stay the same for its life. Nothing else in the address, except the variant.
68. **Before each update, tell what the receiver will see differently.** The client and the person who gets the link, not only the workshop. If they see nothing new, say that.
69. **One job has one name everywhere.** Changing a design is "Update design". Old texts are looked for in every update that changes how something works.

**v34e, mistake:** told 5 minutes, needed about 12. The first measurement came at the end and showed that the opening screen still covered the new picture. For speed work, look first at what the person really sees, before building, and plan the time for it.

### Rules 70 to 83, 28 December 2026 (the bucket and the variations)

70. **Every job up to 30 seconds. LOCKED.** This replaces the 5 minutes of rule 52. If it needs more, find a smarter way first: the logic, the theme and the files that are there, then the internet. A job that cannot be that short is said at the start, with its parts.
71. **Three stages, and each has its own words.** Variation: several ideas, the client chooses one ("Design options", "Crafted by"). Version: the chosen one, corrected until approved ("For approval"). Locked: approved ("Designed by" with full name). First ask which stage it is.
72. **Moving a design saves one number, never a new picture.** The original stays untouched. A picture is made only for a download.
73. **The logic belongs to the tool, not to one picture.** It must work with any picture he adds next year.
74. **What a person sets or adds stays.** After a refresh, after another design, after an update. Until he changes it himself.
75. **Everything he adjusts, he adjusts many times.** Coming back shows the last state, never the start.
76. **What he does counts at once.** No locked button between his move and the main screen.
77. **A new picture takes the place of the old one:** same position, same size.
78. **His browser does the work.** His graphics card, his positions, his files. Not my computer.
79. **Something does not work: first find what blocks it.** Then correct only that.
80. **Look first, download once.** A PDF opens on the screen, with Download on top.
81. **Preview or print?** A preview is light. But where the client must read text, his original picture goes in at full size.
82. **Client words only.** No "artwork", "bleed" or "safe area" for a client. Lines are hairlines with a small name and arrow.
83. **Before the PDF goes out, read every page as the client:** repeated lines, covered text, a logo under the handle, empty boxes without a name.

84. **Light and shine are never made for one product.** They come from the material and the shape, in `materials.js`. Metal: dark studio, few strong lamps (about 6 times the average, measured on a real studio HDR), two shines, thin dark edges. A new metal product only gets `tin: 1`.
85. **White plastic needs a bright studio.** Measured on a real photo: the darkest white stays at 225 of 255. Metal light makes it look dirty (107). Not built yet.
86. **A look is compared with a real photo of the same material before it is given to all products.**

### 28 December 2026: every mistake with the bucket and the variations

**Counter: 565411 on 26 December, 600426 on 28 December in the afternoon, 705445 in the evening.**

| What went wrong | Why | How it was solved | Better way next time |
|---|---|---|---|
| The height of the new bucket was guessed (330 mm), with white strips | I did not use the keyline first | Same drum, height from the keyline | The keyline gives every size. Read it before saying a number |
| Too many questions about things the files already answered | I asked instead of looking | Took the numbers from the keyline and photos | Ask only what files and the internet cannot answer |
| A zig zag cap although his photos show a plain rim | Reused the old lid without comparing | Plain round rim | Compare every part with his photos: rim, handle, knob, ring |
| Said both handle knobs follow the keyline. One does not | I did not measure both | Measured and told him | Say 'checked' only for what was measured |
| The metal look was far too strong | A printed tin was made like bare metal | 15% metal, soft light strips | Printed tin: ink with a soft shine. Only rim and handle are metal |
| Built a new light and planned minutes, although Metal finish existed | Did not look for what exists first | Used the existing material | First question for every wish: does the tool have it already? |
| Told him to press Front in Edit. There is no Front in Edit | I did not walk his path | Check the sides opens with Front | Walk the path on the real screen before writing the steps |
| Proposed a new box and button instead of the screen he uses | Drew something new | The same Update design window | Same job, same screen. Nothing new beside it |
| After Next the keyline was gone. Every small move started again | The step was built for one use only | Flat design always opens on the keyline | Everything a person adjusts is adjusted ten times |
| A move did not reach the main screen without Update design | Saving was tied to a locked button | Every move counts at once | What he sets is set. No extra button |
| The position was lost after a refresh | It lived only in the open page | It is kept | Whatever a person sets must survive a refresh |
| Changing from one design to another jumped to the main screen and back | I closed and opened the window | The window stays, only the design changes | One window for the whole job |
| 3D turned in the window where he only wanted straight views | Same thing on two screens | Front, Back, sides, Top. Still pictures | One screen, one job. 3D is on the main screen |
| Front was marked, but the bucket stood at an angle | The space changed while the view was on its way | The view is kept while the space changes | What is marked is what is shown |
| Changing design took seconds and clicks were ignored | Every move made a new print picture | Only one number is saved | Move = a number. A picture is made only for a download |
| The design went round only for my five prepared pictures | The logic was put into the pictures | The logic is in the bucket: any picture | Logic belongs to the tool, never to one picture |
| The design buttons were missing on the check screen | I added them on one screen only | They are on both | Find the family: where else is this needed? |
| The PDF was made at 300 dpi for a preview | I did not ask what it is for | 110 dpi for the bucket pictures | Ask first: look at it, or print it? |
| Tried to make the PDF on my computer, which took over 45 seconds and gave nothing | Took his work on myself | His browser makes it | His browser, his graphics card, his positions |
| Download did not work on the test page, and I looked in the wrong place | Did not ask what blocks it | Connected to the way that page allows | Something does not work: first find what blocks it |
| Page 2 was first planned with the moved design, not his original | I decided for him | His full original picture | Repeat the wish in one line before building |
| The lines on page 2 were thick and covered the text | Lines were made for the printer, not the client | Hairlines, two lines, small arrows | The client reads the design. Lines stay in the background |
| Text on page 2 was not readable | His 8000 pixel picture was made smaller | The original file goes in untouched | Never make his picture smaller where text must be read |
| The words 'Flat artwork' and 'Bleed' stood in the client PDF | Words for designers | 'Full design', and only cut line and metal ring | Every word: would the client ask what it means? |
| 'Designed by' and 'For approval' stood on unapproved ideas | One text for all stages | 'Crafted by', 'Design options' | First ask which stage: variation, version or locked |
| A new picture started again at position 0 | It was treated as a new design | It takes the place of the old one | A new picture replaces only the picture |
| New pictures disappeared, also each time I updated the page | They lived only in the open page | They are kept | Never lose what a person has added. Do not update the page while he works |
| He had to download the PDF again and again to look at it | Looking and downloading were one thing | It opens first, Download is on top | Look first, download once |
| Long explanations when he needed one line | I explained the cause first | Answer first, one line | Question in one line, answer in one line |
| Times told and not kept, or with extra minutes 'to be safe' | I did not trim before he asked | Every job up to 30 seconds | Trim first, then say the time |
| The rule book was not opened on 28 December until he asked | It looked like a quick demo | Read, and the whole path checked first | Also a demo starts with the rule book |

**Where the 105019 points of this day come from:** 105000 for things told again (21 times 5000: use what is there, keep the time, same screen, no jumping, lost position, lost picture) and 19 single points.

**The one lesson: walk his whole path once, from the first click to the file he sends, before the first line is built.**

### 28 December 2026, evening: the light

| What went wrong | Why | How it was solved | Better way next time |
|---|---|---|---|
| The bucket looked flat, like paper | Light came evenly from all sides | Few strong lamps in a dark room, soft dark edges | Round metal needs light and dark, not only light |
| The dark edges were too strong on white | The value was not made for white products | About 40% lighter and thinner | Judge an edge on a white design first |
| The first plan for the light was made for single products | I thought product by product | One rule from material and shape | First ask: is this a rule for all? |
| The bottle got heavy grey shadows | The metal light was given to plastic too | Plastic keeps its old light. The new one is planned | Compare with a real photo of each material first |

**Counter: 705445 to 705450.** Five single points.

**Open for a future update:** a bright studio for plastic, and the bottle's shape (softer shoulders and base). He sends photos first.


### 2 January 2027: the pouch (v35)

- **Test first, then production. LOCKED.** No product goes directly into the live tool. It is checked against the version before. Only when a person has said it is good, it is moved. Steps: `POUCH.md`, part 5.
- **What works is not changed. LOCKED.** Something new may bring new words and a new look to old products, never another behaviour.
- **No job over 5 minutes.** If it needs more: look for a ready solution online, or ask him. First the time, then the reason.
- **Search first.** Every plan begins with "Looked at:" and links.
- **Nothing extra.** What he did not ask for is not built.
- **No hidden mouse actions.** Scroll moves the page. Zoom has buttons.
- **One coloured button on a screen.** Small things are links.
- **Messages are a few words,** and only when there is a problem.
- **The PDF, the client page and the downloads** are asked about with every change on the screen.
- **Every version is kept whole** under its number, so he can always go back.

All mistakes with their lessons: `POUCH.md`, part 4.


### 2 January 2027, evening: the bottle 880 ml (v36)

- **Look before sending.** A new shape is put beside the real photo from the same angles. Numbers alone are not enough.
- **Only the real product is the reference.** Another bottle of the same kind is not a reference, not even for one detail.
- **One step at a time.** When he asks for references, he gets references. No emails, no plans, no next steps.
- **Two products are never mixed** in one answer. First one is finished, then the other.
- **Do not turn a mistake into its opposite.** Fold, then flat; box, then egg. First find the cause.
- **A prompt for another tool stands on its own:** it may be a new account. What we want back, real page, right, wrong with the reason, mistakes, what is not final.
- **Work on two products means both are delivered.** If one is held back, say it at once.
- **Errors he named come before the delivery.** They are never moved quietly to "later". Read the open list before packing.
- **What works is not tested again.** Look in `TEST-LOG.md` first.

All mistakes with their lessons: `BOTTLE 880.md`, part 4.
