# MAP: every file, what it is for, and where to look

**Written by `docs/tidy.py` from the real files. Do not edit by hand.** First look in `START HERE.md`. Come here only for the line number.

**Used in:** *link* = the client link, *tool* = Edit and your Client page, *when needed* = loaded only when it is opened.

## 1. Base: change seldom, look at everything afterwards

| File | What it is for | Used in | Where to look (name and line) |
|---|---|---|---|
| `store.js` | keeps products and pictures in your own space online. | link and tool | browserStore 3, open 4, run 5, liveStore 20, ask 21, send 22, openStore 29 |
| `viewer.js` | lights the product, folds or unrolls it, and draws it. The shapes are in panels.js (box) and can.js. | tool | pose 13, LID 14, POSES 15, ease 20, MODES 24, DEFAULT_LOOK 31, halfOf 36, createViewer 37, back 39, scene 43, pm 44, controls 46, lamps 50, ground 56 |
| `panels.js` | the N50 box. Its keyline, panel shapes, red lines and panel names. | link and tool | L0 5, IN 7, SLOPE 8, TILT 9, RISE 10, CAP 12, box 15, side 16, FLAT 27, BOX 28, PANELS 29, rectOf 39, xs 40, BOARD 47 |
| `studio.js` | joins the screen to the box. One product is open at a time and every change saves itself. | tool | press 51, el 52, pause 53, FIRST 55, READY_MADE 56, madeFrom 57, MAKER 58, share 59, viewer 60, sheets 61, run 64, done 66, lock 71, dirty 74 |
| `shapes.js` | the product shapes the Studio knows. A design is matched to a shape by the size of its artboard. | link and tool | SHAPES 6, MISSING 14, shapeOf 15, off 16, fits 17, shapeFor 18 |
| `kinds.js` | the list of all kinds of products. A new kind is one file and one line here. The box is in panels.js, because all others use its tools. | link and tool | FILES 4, NAMES 15, KINDS 16, kind 17 |
| `alone.js` | every part and every kind of product stands on its own. If one of them breaks, it is taken off the screen and all others go on working. | link and tool | broken 5, still 6, DRAWS 7, off 8, kindFrom 14, part 16, file 17, safe 18, job 24 |
| `parts.js` | the switchboard. Every feature is one file in the parts folder and one line here. | link and tool | PARTS 4, isOn 20, hidden 21 |
| `sides.js` | the names of the sides, which side faces you, and which sides have a design on them. Used by every screen, the pictures and the PDF. | link and tool | SIDE_NAMES 5, sideName 6, fullName 7, facing 9, bareSide 15, places 17, sidesOf 24 |
| `artwork.js` | reads a design file and cuts it into panels along the keyline. | link and tool | boothSize 7, KEYLINE 12, CDN 13, canvas 15, loadImage 16, scripts 17, loadScript 18, pick 21, key 26, place 31, isBlank 36, readSvg 37, doc 38, box 40 |
| `pictures.js` | the one place that makes product pictures. Always square, the whole product inside, no background. | link and tool | cut 4, png 5, picture 6, asCanvas 13, asPng 14, trim 16 |
| `report.js` | messages, progress and the crash report. Nothing is sent anywhere by itself. | link and tool | steps 4, note 5, timer 9, say 10, quiet 14, again 16, crash 17, close 22, cancelled 31 |
| `loader.js` | the one loading picture for every screen. The product, one big line, a bar with the time on its right, and one small line to read. | link and tool | FACTS 2, LOGO 3, times 4, makeLoader 6, note 10, stop 11, tick 12 |
| `words.js` | the words and dates every screen shares. Read each one aloud: would a normal person say it? | link and tool | longDate 3, safeName 4, thing 6, intoView 9 |
| `live/door.js` | the door of the tool on the internet. You come in with your Google account, a friend with a link you made. Nothing of the tool is loaded before that. | tool | box 3, started 4, newer 6, enter 7, token 9, invited 10, open 14, me 15, forget 23 |
| `theme/fresh.js` | when you come back to the page and there is a newer version, it loads by itself. Never while something is not saved or being written. | link and tool | read 3, LETTER 4, keepFresh 5, mine 6, look 11 |

## 2. Products: one file each

| File | What it is for | Used in | Where to look (name and line) |
|---|---|---|---|
| `can.js` | the metal can. One label wraps round soft corners; rims, lid, handle and cap are metal. | link and tool | CAN_PANELS 8, CORNERS 9, heading 12, TURN 13, DEEP 14, path 15, spot 21, sweep 23, pos 24, plate 29, pts 30, shape 31, handleShape 34, makeCan 39 |
| `bottle.js` | the handle bottle (1 kg). The body is shaped from photos, the label from its keyline. | link and tool | BOTTLE_PANELS 8, OUTLINE 10, FOLDS 11, smooth 14, curve 15, SIDE 16, HOLE 17, distance 18, slim 26, proud 27, flat 28, at 29, solid 30, front 31 |
| `book.js` | a closed paperback. One cover goes round it: back, spine, front. The other three sides are plain paper edges. There are no inside pages. | link and tool | BOOK 7, BOOK_PANELS 8, FOLDS 9, path 12, at 18, paper 19, makeBook 24, root 25, body 26, cover 28, map 31, paperBlock 33, strips 36, redGeo 38 |
| `drum.js` | the 18 litre paint drum. One design goes round a steel body with a raised ring; flower lid, base and handle are metal. | link and tool | DRUM 8, DRUM_PANELS 9, DRUM_KEY 10, DRUM_MARKS 12, LEAN 14, face 16, ROWS 17, at 19, spot 20, lathe 21, TABS 22, petals 23, cols 24, noise 31 |
| `booth.js` | the promotion booth (counter, two poles, header) with a person beside it and height lines. | link and tool | BOOTH 8, setBooth 10, boothPanels 13, SLOTS 14, spot 18, slab 24, PERSON_HALF 29, personShape 30, half 31, head 34, tidy 37, makeBooth 38, PANELS 39, root 40 |
| `marks.js` | the places on a keyline where no design may go, and the client's logo. One list for every screen, the keyline file and the PDF. | link and tool | OWN 5, GREY 6, marksOf 8, wordsFor 10, drawMarks 12, say 13, drawLogo 21 |
| `names.js` | the names of the panels, printed on the product in Keyline only. One list for every screen and file. | link and tool | BOX_NAMES 8, tidy 9, namesOn 10, ORDER 18, panelSizes 19, namesPicture 20 |
| `keyline.js` | the keyline file for Illustrator. Red lines, panel names, no-print areas and the photo are separate named groups. | tool | esc 10, RED 11, NAMES 12, keylineSvg 16, text 18, names 19, booth 79, tx 81, upright 96, onSide 98, grey 100, guides 101, sideKeylineSvg 105, own 106 |

## 3. Shared look

| File | What it is for | Used in | Where to look (name and line) |
|---|---|---|---|
| `theme/theme.js` | one theme for phone and computer. Colours, buttons, views, messages, loading. Change it here and both change. | link and tool | THEME 3 |
| `theme/glide.js` | one movement for everything you can choose. The mark glides from the old choice to the new one, and its frame breathes a little with it. | link and tool | EASE 3, breathe 6, wobble 14, glideIn 17, chosen 18 |
| `icons.js` | the small line icons, the same on every screen. | link and tool | ICON 3 |

## 4. Phone only

| File | What it is for | Used in | Where to look (name and line) |
|---|---|---|---|
| `phone/back.js` | the Back button of the phone closes what is open: the menu or the large photo. | link and tool | open 3, layer 5, follow 7, back 8 |
| `phone/big.js` | a tap on the photo shows it large on a dark screen. Two fingers zoom, two taps too. Close: the cross, a swipe up or down, or Back. | link and tool | first2 6, makeBig 8, box 9, turn 10, open 13, paint 14, plain 15, pair 16, begin 17, shut 18, put 37, next 39 |
| `phone/look.js` | only the places on a phone. Top to bottom, little space. The theme is in theme/theme.js | link and tool | PHONE 3, RAIL 44 |
| `phone/rail.js` | the pictures on a phone, in one row. One of them is the real 3D. | link and tool | el 5, makeRail 8, stage 9, rail 10, active 11, wide 16, jump 17, middle 18, rest 19, place 22, put 31, load 35, quick 43, near 47 |
| `phone/sheet.js` | a small panel that comes up from the bottom of the phone with a few choices. A tap outside or Back closes it. | link and tool | el 3, makeSheet 4, box 5, shut 6 |
| `phone/shell.js` | what stands around the photo on a phone: the menu behind the three lines, and the share icon. | link and tool | el 6, makeShell 9, bar 10, menu 11, shut 15, noHover 25, busy 27, foot 37, both 38, stay 41 |

## 5. Computer only

| File | What it is for | Used in | Where to look (name and line) |
|---|---|---|---|
| `computer/look.js` | only the places on a computer. The theme is in theme/theme.js | link and tool | COMPUTER 3 |

## 6. Client link

| File | What it is for | Used in | Where to look (name and line) |
|---|---|---|---|
| `client/client.js` | the page a client opens by link. It is put together from the same pieces as your tool. | link | wait 26, open_ 28, mount 31, root 32, now 33, asStore 34, ids 35, chip 36, link 37, image 38, get 39, gallery 40, backdrop 41, oldNew 43 |
| `client/link.js` | opens the client page from a shared link, and keeps it up to date by itself. | link | host 14, root 15, loader 16, known 18, card 19, LOAD 20, LINK 21, store 22, asked 23, idOf 24, read 25, build 26, pics 27, show 30 |
| `client/page.js` | the client page. Everything both screens share comes from the main tool: its style (the "look" part of index.html), | link | own 9, look 10, CSS 11, STORE_PHONE 21, BODY 31 |
| `client/real3d.js` | the second 3D, for the client page, for checking a new design, and for making the client's pictures. | link and tool | canShow 3, LOOK 6, viewer 7, park 8, show 9, hide 10, start 11, put 16, wide 18, turn 24, use 25 |
| `client/zip.js` | packs pictures into one file. They are already small, so nothing is squeezed. | link and tool | zip 2, crc 3, out 4, size 11 |

## 7. Parts: one feature each

| File | What it is for | Used in | Where to look (name and line) |
|---|---|---|---|
| `parts/about.js` | what the product is, its sizes, the date and who designed it. | link and tool | el 7, ABOUT 8, makeAbout 11, sizes 12 |
| `parts/allpdf.js` | one client PDF for all designs of a bucket or a pouch. Two pages for each design: the product from every side, then the flat design with its lines. | when needed | INK 9, saveAllPdf 11, pdf 13, text 14, head 15, foot 20, flat 25 |
| `parts/answer.js` | Approve design or Ask for a change. Every button here really works, on your screen and on the client's. | link and tool | el 4, ANSWER 5, makeAnswer 8, pending 9, settled 10, card 11, answer 12, approve 26 |
| `parts/background.js` | six backgrounds, the most used first. What is selected is what you see and what you download. | link and tool | el 7, PLAIN 8, light 9, icon 10, makeBackground 13, kind 14, css 15, add 16, pixel 20, pick 21, learn 22, draw 23, apply 27, tone 34 |
| `parts/chip.js` | the one message, bottom centre: what it is about, and what is happening. It never jumps: the same message changes its words. | link and tool | el 2, makeChip 4, timer 5 |
| `parts/compare.js` | the product beside something everybody knows, both at their true size. A hand for small packs, a person for big ones. | link and tool | HAND 7, hand 9, person 10, makeCompare 14, shown 15, sizeOf 16, draw 17, open 27, make 31, fresh 33, file 35, close 36, picture 39 |
| `parts/downloads.js` | Download images, Download detailed PDF, and only the picture you see. Every step says which product and what is happening. | link and tool | wait 9, phone 10, makeDownloads 13, busy 14, lock 15, job 16, appleSave 28, images 32, all 44, pdf 48, own 52, one 58 |
| `parts/eachside.js` | one screen for a product with sides. The sides are small at the top, the chosen one is large below. | tool | el 7, blank 8, white 9, kept 10, eachSide 14, now 16, row 17, cards 18, cut 24, thumb 25, marks 26, load 32, pick 36, stand 39 |
| `parts/feedback.js` | Send feedback opens the email of the phone or computer, with the product and its link already written. | link and tool | FEEDBACK 3, MAIL 4, makeFeedback 7 |
| `parts/install.js` | Install app. Chrome and Edge can put the tool on the desktop with its own icon. The line shows only when that is possible. | when needed | start 3, line 5 |
| `parts/invite.js` | Invite a friend. One link for one person, with full access. Only you see this part. | when needed | el 3, ask 4, LOOK 7, MAIL 8, start 9, name 11, box 12, shut 13, draw 14, open 23 |
| `parts/maincolour.js` | the strongest colour of a picture, for a cap that should match the label. White, grey and black do not count. Nothing found: '' | tool | mainColour 5, top 11 |
| `parts/middle.js` | the middle of the tool (small pictures, grey area, view bar, loading) for use inside a window. It is a copy of the page's own parts, driven by gallery.js. Nothing is drawn new here. | tool | HERE 10, one 12, middle 13, make 15, host 16, thumbs 17, css 21, now 23, gallery 24 |
| `parts/oldnew.js` | the old and the new design in one picture, with a line to pull across. It gets two pictures and nothing else. | when needed | host 3, clamp 24, run 76, leave 82, mine 83 |
| `parts/onkeyline.js` | opens the page where a picture is placed under the keyline of the open product, and gives back a file that fits. | tool | pathOf 12, box 13, edges 16, all 17, pictureOf 22, most 23, url 31, placeOnKeyline 37, own 38, real 39, lines 40, cut 41, inside 43, at 44 |
| `parts/onlinestore.js` | how the product looks in an online store. It is the client page itself: same photos, same product, same buttons. | link and tool | el 7, LOREM 8, STAR 9, STARS 10, storeTab 13, makeStore 14, line 15, page 18, fill 21 |
| `parts/pixel.js` | the only way to pick your own colour. The pixels of the product, enlarged, one frame in the middle, and OK. | link and tool | el 7, makePixel 15, spot 16, shot 18, open 27 |
| `parts/place.js` | the page where an image is placed under the keyline. It knows nothing about products: it gets an image and lines, and gives back the result. | tool | host 3, clamp 32, run 121, where 136, leave 137, pressUse 138, mine 139 |
| `parts/row.js` | one product in a list. The picture, the name and small lines under it. Edit, Client page, the phone and the client's link all use this one. | link and tool | el 3, PLAIN 4, productRow 6 |
| `parts/seepdf.js` | shows a finished PDF on the screen first. Download only when it is right. | when needed | open 4, make 5, seePdf 6, back 8, bar 9, down 10, list 11, gone 12, doc 15 |
| `parts/settings.js` | More settings on Edit. Product, light and shadow, picture and PDF. Backup is in studio.js. | tool | BOOTH_SIZE 11, el 13, press 14, startSettings 17, number 19, MM 32, dial 36, fillShadow 37, oldLooks 40, fillLook 41, fillMaterial 50, balls 51, fill 57, can 63 |
| `parts/share.js` | one link for one product, with its variants, kept up to date by itself. It belongs to the product you have open. | tool | el 12, plainText 14, nameLink 15, linkOf 16, steady 18, wait 20, startShare 23, shares 24, all 25, wants 26, newest 28, shareOf 29, olds 30, isOn 31 |
| `parts/waiting.js` | the tab on Edit when a client answered. Yellow: a change is asked. Green: approved. It stays, whatever product is open, until you press the button on it. | tool | el 5, makeWaiting 8, tab 9 |

## 8. Edit, light, files and the rest

| File | What it is for | Used in | Where to look (name and line) |
|---|---|---|---|
| `backgrounds.js` | colour, gradient, ready images, own image or nothing, painted the same on screen and in downloads. | link and tool | shade 2, READY 5, kindOf 30, GRADIENTS 32, styleOf 33, placeOf 35, paintBackground 38, ready 47, designGradients 57, all 65, light 68, main 69 |
| `backup.js` | every product, design and picture in one file, and the way back from that file. | tool | FILES 6, makeBackup 7, ids 8, readBackup 14, info 17, putBack 20, now 21 |
| `body880.js` | only the shape of the 880 ml handle bottle: body and cap, in millimetres. y 0 is the table, x 0 the middle of the cap, the front looks to +z. | link and tool | STRIP_GLSL 7, float 13, float 14, float 15, float 16, makeSpline 64, xs 66, ys 67, dxs 68, ms 69, tangs 74, clamp 122, smoothstep 126, smootherstep 131 |
| `bottle880.js` | the 880 ml handle bottle with two stickers, front and back. The shape stands in body880.js, the cut line of the stickers comes from the printer's file. | link and tool | CUTS 10, OFF 12, ease 13, inside 14, mask 17, makeBottle 21, root 22, skin 23, body 26, outer 30, spots 31, face 36, label 37, high 39 |
| `bucket.js` | the 18 litre metal bucket. The design goes round a printed tin body with a raised ring; plain round rim, wire handle. | link and tool | DRUM 8, DRUM_PANELS 9, DRUM_KEY 10, DRUM_MARKS 12, LEAN 14, face 16, ROWS 17, at 19, spot 20, lathe 21, noise 22, picture 23, SHINE 25, tin 26 |
| `downloads.js` | pictures and the client PDF. File names and types are chosen here, not by the person. | link and tool | saveFile 7, clean 11, fileName 12, breathe 14, clear 16, sizeText 18 |
| `gallery.js` | the middle of both screens. Left column: only photos of the product. Top right, small: Flat view, Keyline, Compare size. | link and tool | LIFE_IDS 14, inOrder 16, viewOf 17, el 18, makeGallery 21, stage 22, beside 23, inSight 24, thumbs 25, more 33, bar 35, mine 36, views 37, glide 38 |
| `history.js` | version names. Add one entry at the top for every update. NEXT holds what is planned. | tool | VERSIONS 3, NEXT 63, VERSION 64 |
| `life.js` | three real-life pictures for a product. The tool writes the prompt, ChatGPT makes the picture, you add it in the product window. | link and tool | LIFE 4, SHOOT 5, LIKE 7, prompt 9, real 11, booth 12, scene 13, square 20, url 21 |
| `materials.js` | what the pack is made of. Standard is the clean look every product starts with. | tool | MATERIALS 4, STANDARD 5, FEEL 6, RULE 15, FILM 25, END 30, TIN 31, metalParts 33, seen 34, metalEdge 36, applyMaterial 37, own 38, shine 39, feelShader 44 |
| `pdf.js` | the client PDF. A4 landscape: 1 the product, 2 the design on its keyline, 3 the keyline only. | tool | INK 12, longDate 13, savePdf 15, pdf 18, shape 19, text 20, stroke 27, frame 28, paper 42, cell 43, sides 53, folds 63, label 71, sheets 98 |
| `picker.js` | the colour picker (square, rainbow strip, code). Opens for every colour box in the tool. | tool | input 3, toRgb 5, toHex 6, fromHex 7, read 8, hi 9, show 13, rgb 14, open 22, close 28, drag 30, startPicker 34 |
| `pouch.js` | a stand-up zipper pouch. One film: front, base, back. All numbers are millimetres from its keyline: 620 x 220 mm. | link and tool | step 7, belly 9, round 10, HALF 12, across 13, line 14, lo 15, end 16, build 21, rows 22, wall 24, high 28, top 29, sway 32 |
| `pouch185.js` | a stand-up pouch without a zipper, 185 x 215 mm. Made from pouch.js, see POUCH.md. All numbers are millimetres from its keyline: 530 x 185 mm. | link and tool | step 7, belly 9, round 10, HALF 12, across 13, line 14, lo 15, end 16, build 21, rows 22, wall 24, high 28, top 29, sway 32 |
| `product.js` | the one window for adding a product, updating its design and adding a size. | tool | el 17, nice 19, smallOf 20, startProductWindow 22, STEPS 24, SIDES 25, part 26, place 27, twice 28, steps 29, update 30, done 31, leftOver 32, keep 33 |
| `products.js` | the left side. One folder per client; products and folders can be dragged into any order. | tool | el 10, OTHER 11, groupOf 12, folderOf 13, startProducts 16, soft 17, live 18, folders 19, inside 20, closeMenu 23, menu 24, dots 29, field 31, only 38 |
| `shadow.js` | the shadow and the reflection on the table. | tool | SHADOWS 6, KIND 7, golden 10, samples 11, tableShadow 19, list 20, geo 21, slant 22, area 24, mat 25, mesh 30, strength 31, plane 32, angle 43 |
| `studiolight.js` | the room of light around the pack (what shines and reflects on it), and the small light control in More settings. | tool | studioRoom 5, lobe 7, lights 8, soft 10, tall 12, lightDial 19, svg 21, show 22, turn 23, at 24 |

## 9. Server

| File | What it is for | Where to look |
|---|---|---|
| `functions/[[path]].js` | The only server file. It keeps your products (D1, called DB) and pictures (KV, called FILES), checks who is signed in, and gives a client only their own link. | MINE 3, HEAD 4, json 5, b64 6, un64 7, ready 9, setup 10, get 11, put 12, secret 15, key 16, same 20, signedIn 21, google 26, pub 29, good 30, enter 35, hash 36, join 38, db 39, friends 47, db 48, slot 56, tooMany 57, wrong 58, mail 61, line 64, LINK 69, onlyOne 71, all 72, client 75, db 76, GUARDED 92, safe 93, card 94, which 97, name 98, tags 99, onRequest 103, url 104, clean 105 |
