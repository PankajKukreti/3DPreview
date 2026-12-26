# MAP: jump straight to the right place

Three questions: **phone or computer? which page? which part?** Then open only that line, never the whole file. Made again after every update.

## 0. ONE THEME: what connects phone and computer

Phone and computer differ only in **where** things stand. Everything below is the same on both. Change it once, and both change.

| What | Always the same |
|---|---|
| Text | #1D2320 |
| Chosen | yellow #F5DC8C, thin line #E3C25A |
| Main button | light cream #FBF2D5 |
| Loading and saving line | honey #EBCD8C |
| Thin lines | #E0E5E2 |
| Product area | #E6E6E6 |
| Sign out | red #B3423A |
| Green | nowhere |
| Open product in the list | thin yellow line on the left, white background |
| Icons | images: arrow down · PDF: document · share: three dots · feedback: envelope |
| Views | white bar, the chosen one yellow with its icon |
| Background | the word on the left, six circles in one line |
| Messages | white, thin grey line, bottom centre: product, then what is happening |
| Words | 3D view · Flat view · Keyline · Compare size · Download detailed PDF · Send feedback |
| Loading | the real product, soft, with “Loading in 3D” |

| Places | Phone | Computer |
|---|---|---|
| Direction | top to bottom, one thing under the other | left to right: products, photo, buttons |
| Space | little: fold away what is not needed at once | enough: show it. Inside a column one below the other, never squeezed |

**After every change:** open phone and computer side by side and compare them with this table.

## 1. PHONE

### Client page (what the client opens)
| Part | File | Line |
|---|---|---|
| Look: places, sizes, spaces | `public/phone/look.js` | 3 |
| Order of the parts | `public/client/page.js` | 33 |
| Swipe, and turning on the product | `public/phone/rail.js` | 8 |
| Large photo | `public/phone/big.js` | 7 |
| Panel with the download choice | `public/phone/sheet.js` | 4 |
| Menu, share icon | `public/phone/shell.js` | 9 |
| Product size on the screen | `public/viewer.js` | 153 |
| White page or link does not open | `public/client/link.js` | 29 |

### Online store page
| Part | File | Line |
|---|---|---|
| Look | `public/client/page.js` | 28 |
| Text, stars, price | `public/parts/onlinestore.js` | 14 |

### Edit, and your own Client page
| Part | File | Line |
|---|---|---|
| Look: places, sizes, spaces | `public/phone/look.js` | 3 |
| Product list | `public/products.js` | 74 |
| Bottom line and right part | `public/index.html` | 184 |

## 2. COMPUTER

### Client page (what the client opens)
| Part | File | Line |
|---|---|---|
| Look: places | `public/computer/look.js` | 2 |
| Narrow product strip | `public/client/page.js` | 18 |
| Order of the parts | `public/client/page.js` | 33 |
| White page or link does not open | `public/client/link.js` | 29 |

### Online store page
| Part | File | Line |
|---|---|---|
| Look | `public/index.html` | 63 |
| Text, stars, price | `public/parts/onlinestore.js` | 14 |

### Edit
| Part | File | Line |
|---|---|---|
| Look: columns and spaces | `public/index.html` | 85 |
| Right column | `public/index.html` | 143 |
| Product list on the left | `public/products.js` | 56 |
| Folders, drag and drop | `public/products.js` | 81 |
| Add product, Upload new version | `public/product.js` | 18 |
| More settings | `public/parts/settings.js` | 16 |
| Invite a friend | `public/parts/invite.js` | 7 |
| Install app | `public/parts/install.js` | 3 |
| Version history text | `public/history.js` | 3 |

### Your own Client page
| Part | File | Line |
|---|---|---|
| Round product pictures | `public/products.js` | 69 |
| Change between Edit and Client page | `public/studio.js` | 246 |

## 3. SAME ON BOTH (one change, both change)

### Parts
| Part | File | Line |
|---|---|---|
| Background | `public/parts/background.js` | 13 |
| Downloads: images, PDF | `public/parts/downloads.js` | 12 |
| About, sizes | `public/parts/about.js` | 10 |
| Compare size | `public/parts/compare.js` | 18 |
| Approve, Ask for a change | `public/parts/answer.js` | 8 |
| Answer tab on Edit | `public/parts/waiting.js` | 8 |
| Share link | `public/parts/share.js` | 22 |
| 3D view, Flat view, Keyline | `public/gallery.js` | 19 |
| Turning, camera, light | `public/viewer.js` | 160 |
| Loading screen | `public/loader.js` | 6 |

### Look and words
| Part | File | Line |
|---|---|---|
| Theme: colours, buttons | `public/theme/theme.js` | 3 |
| Older shared look | `public/index.html` | 11 |
| Saving message | `public/parts/chip.js` | 4 |
| Send feedback | `public/parts/feedback.js` | 7 |
| Icons | `public/icons.js` | 3 |
| Words and dates | `public/words.js` | 3 |
| Switch a part on or off | `public/parts.js` | 3 |

## 4. SERVER

### Sign-in and links
| Part | File | Line |
|---|---|---|
| Who may open what | `functions/[[path]].js` | 98 |
| What a client gets | `functions/[[path]].js` | 70 |
| Files behind the sign-in | `public/_routes.json` | 3 |

## Traps, already paid for

- The client page may never load the files in `_routes.json`: clients would see a white page
- The client page takes its shared look from `index.html` (`id="look"`). A change there changes both screens
- The online store page on a phone uses the client page. Check it when the gallery or the phone look changes
- The check machine starts empty: bring the products back from the backup first

## Every file and what is inside (name: line)

- **`functions/[[path]].js`** (137 lines): The only server file. It keeps your products (D1, called DB) and pictures (KV, called FILES), checks who is signed in, and gives a client only their o  
  MINE: 3, HEAD: 4, json: 5, un64: 7, setup: 10, same: 20, signedIn: 21, google: 26, enter: 35, hash: 36, join: 38, friends: 47, slot: 56, tooMany: 57, wrong: 58, mail: 61, line: 64, LINK: 69, client: 70, GUARDED: 87, safe: 88, card: 89, onRequest: 98
- **`public/artwork.js`** (127 lines): artwork.js: reads a design file and cuts it into panels along the keyline.  
  canvas: 13, loadImage: 14, scripts: 15, loadScript: 16, pick: 19, place: 29, isBlank: 34, readSvg: 35, liveText: 42, draw: 44, lost: 52, smallPhoto: 56, readPdf: 68, readBooth: 80, pages: 81, byShape: 82, real: 84, sheet: 85, missing: 90, toSlots: 93, flat: 94, wordsOf: 98, readPicture: 99, readDesign: 104, toBlob: 112, cutPanel: 115, nameParts: 123, wrap: 124, blobOf: 126
- **`public/backgrounds.js`** (72 lines): backgrounds.js: colour, gradient, ready images, own image or nothing, painted the same on screen and in downloads.  
  shade: 2, READY: 5, kindOf: 30, GRADIENTS: 32, styleOf: 33, placeOf: 35, paintBackground: 38, ready: 47, designGradients: 57, light: 68, main: 69
- **`public/backup.js`** (24 lines): backup.js: every product, design and picture in one file, and the way back from that file.  
  FILES: 5, makeBackup: 6, readBackup: 13, putBack: 19
- **`public/book.js`** (54 lines): VERSION v33  
  BOOK: 7, BOOK_PANELS: 8, FOLDS: 9, path: 12, paper: 19, makeBook: 24, body: 26, strips: 36, shape: 42, outline: 49
- **`public/booth.js`** (101 lines): booth.js: the promotion booth (counter, two poles, header) with a person beside it and height lines.  
  BOOTH: 7, setBooth: 9, boothPanels: 12, spot: 17, slab: 23, PERSON_HALF: 28, personShape: 29, tidy: 36, makeBooth: 37, plate: 43, mats: 51, strips: 60, grey: 68, height: 71, parts: 78, block: 80, shape: 83, face: 89, extras: 90
- **`public/bottle.js`** (122 lines): bottle.js: the handle bottle (1 kg). The body is shaped from photos, the label from its keyline.  
  BOTTLE_PANELS: 7, OUTLINE: 9, FOLDS: 10, smooth: 13, curve: 14, distance: 17, slim: 25, proud: 26, flat: 27, solid: 29, front: 30, bodyGeometry: 32, quad: 47, heading: 59, path: 60, DROP: 65, drop: 66, makeBottle: 68, lathe: 74, cols: 84, strips: 90, shape: 104, outline: 111
- **`public/can.js`** (103 lines): can.js: the metal can. One label wraps round soft corners; rims, lid, handle and cap are metal.  
  CAN_PANELS: 7, CORNERS: 8, heading: 11, TURN: 12, path: 14, spot: 20, sweep: 22, plate: 28, handleShape: 33, makeCan: 38, capMat: 41, cols: 63, strips: 69, shape: 79, outline: 87
- **`public/client/client.js`** (77 lines): VERSION v33b  
  wait: 25, open_: 27, mount: 30, root: 31, asStore: 33, chip: 35, link: 36, image: 37, gallery: 39, backdrop: 40, about: 41, mail: 42, shop: 43, hooks: 44, inked: 47, check: 48, bring: 49, items: 54, open: 59, closedPage: 72
- **`public/client/link.js`** (50 lines): VERSION v33  
  loader: 16, LINK: 21, store: 22, idOf: 23, read: 24, build: 25, pics: 26, show: 29
- **`public/client/page.js`** (37 lines): VERSION v33b  
  look: 10
- **`public/client/real3d.js`** (26 lines): real3d.js: the second 3D, for the client page, for checking a new design, and for making the client's pictures.  
  canShow: 3, LOOK: 6, viewer: 7, show: 9, hide: 10, start: 11, wide: 18
- **`public/client/zip.js`** (14 lines): zip.js: packs pictures into one file. They are already small, so nothing is squeezed.  
  size: 11
- **`public/computer/look.js`** (13 lines): computer/look.js: only the places on a computer. The theme is in theme/theme.js
- **`public/downloads.js`** (19 lines): VERSION v33  
  saveFile: 7, clean: 11, fileName: 12, breathe: 14, clear: 16, sizeText: 18
- **`public/drum.js`** (110 lines): VERSION v33e  
  DRUM: 8, DRUM_PANELS: 9, DRUM_KEY: 10, DRUM_MARKS: 12, LEAN: 14, face: 16, ROWS: 17, spot: 20, lathe: 21, petals: 23, cols: 24, noise: 31, picture: 32, SHINE: 34, band: 37, disc: 39, paint: 43, makeDrum: 44, strips: 80, redGeo: 84, shape: 88, marks: 95, outline: 99
- **`public/gallery.js`** (103 lines): VERSION v33e  
  LIFE_IDS: 12, inOrder: 14, viewOf: 15, makeGallery: 19, stage: 20, beside: 21, inSight: 22, thumbs: 23, more: 31, views: 35, glide: 36, hello: 43, wayBack: 44, words: 52, firstTip: 54, near: 57, still: 59, show: 60, slide: 67, setMode: 73, large: 81, hasCompare: 85, seen: 89
- **`public/history.js`** (49 lines): VERSION v33e  
  VERSIONS: 3, NEXT: 47
- **`public/icons.js`** (4 lines): icons.js: the small line icons, the same on every screen.  
  ICON: 3
- **`public/index.html`** (248 lines): styles and page
- **`public/keyline.js`** (89 lines): VERSION v33e  
  NAMES: 15, keylineSvg: 19, drum: 20, text: 21, names: 22, booth: 75
- **`public/life.js`** (25 lines): VERSION v33  
  LIFE: 4, SHOOT: 5, LIKE: 7, prompt: 9, real: 11, scene: 13, square: 20
- **`public/live/door.js`** (26 lines): VERSION v33a  
  started: 4, enter: 6, invited: 9, open: 13, forget: 22
- **`public/loader.js`** (31 lines): loader.js: the one loading picture for every screen. The product, one big line, a bar with the time on its right, and one small line to read.  
  FACTS: 2, times: 4, makeLoader: 6, note: 10, stop: 11, tick: 12
- **`public/marks.js`** (25 lines): VERSION v33e  
  marksOf: 7, wordsFor: 9, drawMarks: 11, drawLogo: 20
- **`public/materials.js`** (26 lines): VERSION v33e  
  MATERIALS: 3, STANDARD: 4, FEEL: 5, applyMaterial: 11, feelShader: 16
- **`public/names.js`** (29 lines): VERSION v33e  
  BOX_NAMES: 7, tidy: 8, namesOn: 9, ORDER: 17, panelSizes: 18, namesPicture: 19
- **`public/panels.js`** (165 lines): panels.js: the N50 box. Its keyline, panel shapes, red lines and panel names.  
  side: 16, FLAT: 27, PANELS: 29, rectOf: 39, BOARD: 47, insetPolygon: 49, panelGeometry: 60, area: 62, paperGrain: 79, makeCap: 87, flange: 89, keyLines: 106, lines: 107, lineGeometry: 116, draw: 122, LABELS: 134, labelSpot: 140, makeSign: 144, makeLabels: 152, group: 153
- **`public/parts.js`** (21 lines): parts.js: the switchboard. Every feature is one file in the parts folder and one line here.  
  PARTS: 3, isOn: 19, hidden: 20
- **`public/parts/about.js`** (22 lines): about.js: what the product is, its sizes, the date and who designed it.  
  makeAbout: 10, sizes: 11
- **`public/parts/answer.js`** (35 lines): answer.js: Approve design or Ask for a change. Every button here really works, on your screen and on the client's.  
  makeAnswer: 8, settled: 10, card: 11, answer: 12, approve: 26
- **`public/parts/background.js`** (45 lines): VERSION v32c  
  PLAIN: 8, light: 9, icon: 10, makeBackground: 13, kind: 14, pixel: 20, pick: 21, learn: 22, draw: 23, apply: 27, tone: 34, WORD: 36
- **`public/parts/chip.js`** (16 lines): chip.js: the one message, bottom centre: what it is about, and what is happening. It never jumps: the same message changes its words.  
  makeChip: 4
- **`public/parts/compare.js`** (48 lines): VERSION v32c  
  hand: 7, person: 8, trim: 11, makeCompare: 18, shown: 19, sizeOf: 20, draw: 21, open: 30, make: 34, fresh: 36, file: 38, close: 39, picture: 42
- **`public/parts/downloads.js`** (58 lines): downloads.js: Download images, Download detailed PDF, and only the picture you see. Every step says which product and what is happening.  
  wait: 8, phone: 9, makeDownloads: 12, lock: 14, appleSave: 27, images: 31
- **`public/parts/feedback.js`** (16 lines): feedback.js: Send feedback opens the email of the phone or computer, with the product and its link already written.  
  makeFeedback: 7
- **`public/parts/install.js`** (9 lines): install.js: Install app. Chrome and Edge can put the tool on the desktop with its own icon. The line shows only when that is possible.  
  start: 3
- **`public/parts/invite.js`** (24 lines): invite.js: Invite a friend. One link for one person, with full access. Only you see this part.  
  MAIL: 6, start: 7, shut: 11, draw: 12, open: 21
- **`public/parts/onlinestore.js`** (31 lines): VERSION v32c  
  LOREM: 8, STARS: 10, makeStore: 14, fill: 21
- **`public/parts/pixel.js`** (47 lines): VERSION v32c  
  makePixel: 14, shot: 17, open: 26
- **`public/parts/settings.js`** (69 lines): VERSION v33e  
  press: 13, startSettings: 16, number: 18, dial: 35, fillShadow: 36, oldLooks: 39, fillLook: 40, fillMaterial: 49, balls: 50, fill: 56
- **`public/parts/share.js`** (107 lines): VERSION v33e  
  plainText: 13, nameLink: 14, linkOf: 15, steady: 17, wait: 19, startShare: 22, shares: 23, wants: 25, newest: 26, shareOf: 27, isOn: 28, mark: 30, late: 31, plain: 32, forReal: 33, cardOf: 36, pack: 37, save: 46, later: 49, sync: 50, share: 64, link: 70, copy: 76, allOf: 89, pickT: 93, rename: 95, loading: 99
- **`public/parts/waiting.js`** (17 lines): waiting.js: the tab on Edit when a client answered. Yellow: a change is asked. Green: approved. It stays, whatever product is open, until you press th  
  makeWaiting: 8
- **`public/pdf.js`** (128 lines): VERSION v33e  
  longDate: 12, savePdf: 14, shape: 18, text: 19, stroke: 26, frame: 27, paper: 41, cell: 42, sides: 52, folds: 62, label: 69, sheets: 94
- **`public/phone/back.js`** (6 lines): back.js: the Back button of the phone closes what is open: the menu or the large photo.  
  open: 2, layer: 4, back: 5
- **`public/phone/big.js`** (30 lines): big.js: a tap on the photo shows it large on a dark screen. Two fingers zoom, two taps too. Close: the cross, a swipe up or down, or Back.  
  zoomOut: 5, makeBig: 7, near: 11, shut: 12
- **`public/phone/look.js`** (52 lines): VERSION v33b
- **`public/phone/rail.js`** (84 lines): VERSION v33b  
  makeRail: 8, active: 11, place: 14, load: 27, quick: 35, near: 39, grip: 52, give: 53, down: 60
- **`public/phone/sheet.js`** (14 lines): sheet.js: a small panel that comes up from the bottom of the phone with a few choices. A tap outside or Back closes it.  
  makeSheet: 4, shut: 6
- **`public/phone/shell.js`** (52 lines): VERSION v32b  
  makeShell: 9, shut: 15, stay: 37
- **`public/picker.js`** (46 lines): picker.js: the colour picker (square, rainbow strip, code). Opens for every colour box in the tool.  
  toRgb: 5, toHex: 6, fromHex: 7, read: 8, show: 13, open: 22, close: 28, drag: 30, startPicker: 34
- **`public/pictures.js`** (15 lines): pictures.js: the one place that makes product pictures. Always square, the whole product inside, no background.  
  picture: 5, asCanvas: 12, asPng: 13
- **`public/product.js`** (145 lines): VERSION v33a  
  nice: 15, smallOf: 16, startProductWindow: 18, STEPS: 20, update: 21, done: 22, leftOver: 23, keep: 24, draw: 27, next: 35, head: 38, keylineButton: 39, asProduct: 40, widthField: 42, forReal: 43, PANES: 44, moved: 103, take: 107, open: 129, close: 137, edited: 138
- **`public/products.js`** (99 lines): products.js: the left side. One folder per client; products and folders can be dragged into any order.  
  groupOf: 12, folderOf: 13, startProducts: 16, live: 18, folders: 19, inside: 20, closeMenu: 23, menu: 24, dots: 29, field: 31, only: 38, dragged: 41, landing: 42, place: 47, mates: 52, told: 54, wideRow: 68, circles: 69, lines: 74, draw: 81
- **`public/report.js`** (31 lines): report.js: messages, progress and the crash report. Nothing is sent anywhere by itself.  
  steps: 3, note: 4, quiet: 13, crash: 16, close: 21
- **`public/shadow.js`** (98 lines): shadow.js: the shadow and the reflection on the table.  
  SHADOWS: 6, KIND: 7, samples: 11, tableShadow: 19, area: 24, strength: 31, tableMirror: 67, target: 68
- **`public/shapes.js`** (43 lines): VERSION v33e  
  SHAPES: 10, shapeOf: 39, fits: 41, shapeFor: 42
- **`public/sides.js`** (33 lines): VERSION v33e  
  SIDE_NAMES: 5, sideName: 6, fullName: 7, facing: 9, bareSide: 15, places: 17, sidesOf: 24
- **`public/store.js`** (30 lines): store.js: keeps products and pictures in your own space online.  
  browserStore: 3, open: 4, liveStore: 20, send: 22, openStore: 29
- **`public/studio.js`** (362 lines): VERSION v33a  
  press: 46, pause: 48, FIRST: 50, READY_MADE: 51, madeFrom: 52, MAKER: 53, share: 54, sheets: 56, lock: 66, savedText: 70, changed: 71, paused: 72, write: 73, picture: 87, past: 90, keep: 91, change: 92, undoT: 99, offerUndo: 100, undo: 102, getSheet: 107, sides: 113, show: 114, card: 123, makeCard: 124, clientIds: 125, imagesT: 126, remember: 130, lastSeen: 131, loading: 133, loaded: 137, inTime: 138, openIt: 140, CLEAN: 142, fillTry: 143, GREY: 144, openProduct: 145, whole: 152, remove: 153, copyOf: 154
- **`public/studiolight.js`** (24 lines): studiolight.js: the room of light around the pack (what shines and reflects on it), and the small light control in More settings.  
  studioRoom: 5, lobe: 7, lights: 8, lightDial: 15, show: 18, turn: 19
- **`public/theme/fresh.js`** (13 lines): VERSION v32b  
  read: 3, keepFresh: 5
- **`public/theme/glide.js`** (28 lines): VERSION v32c  
  EASE: 3, breathe: 6, wobble: 14, glideIn: 17, chosen: 18
- **`public/theme/theme.js`** (28 lines): VERSION v33a
- **`public/viewer.js`** (370 lines): VERSION v33e  
  pose: 17, POSES: 19, ease: 24, MODES: 28, DEFAULT_LOOK: 35, halfOf: 40, createViewer: 41, lamps: 54, grain: 63, uWhite: 65, MAKE: 90, solid: 91, shape: 92, setBoard: 98, fold: 103, foldBox: 109, applyMix: 135, getFolds: 143, setFolds: 144, foldsFor: 145, fitDistance: 146, withLabels: 151, fillPhone: 153, moveCamera: 160, aimLights: 172, applyLook: 182, wallLine: 192, paint: 199, draw: 200, picture: 205, sharp: 206, resize: 207, frame: 216, pressed: 245, VIEWS: 250, viewOf: 251, LEFT: 252, quiet: 254, hold: 255, setMix: 256
- **`public/words.js`** (9 lines): VERSION v33e  
  longDate: 3, safeName: 4, thing: 5, intoView: 8
