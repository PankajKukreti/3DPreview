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
| Product size on the screen | `public/viewer.js` | 151 |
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
| Add product, Upload new version | `public/product.js` | 17 |
| More settings | `public/parts/settings.js` | 15 |
| Invite a friend | `public/parts/invite.js` | 7 |
| Install app | `public/parts/install.js` | 3 |
| Version history text | `public/history.js` | 3 |

### Your own Client page
| Part | File | Line |
|---|---|---|
| Round product pictures | `public/products.js` | 69 |
| Change between Edit and Client page | `public/studio.js` | 245 |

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
| Turning, camera, light | `public/viewer.js` | 158 |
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
- **`public/artwork.js`** (126 lines): artwork.js: reads a design file and cuts it into panels along the keyline.  
  canvas: 12, loadImage: 13, scripts: 14, loadScript: 15, pick: 18, place: 28, isBlank: 33, readSvg: 34, liveText: 41, draw: 43, lost: 51, smallPhoto: 55, readPdf: 67, readBooth: 79, pages: 80, byShape: 81, real: 83, sheet: 84, missing: 89, toSlots: 92, flat: 93, wordsOf: 97, readPicture: 98, readDesign: 103, toBlob: 111, cutPanel: 114, nameParts: 122, wrap: 123, blobOf: 125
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
- **`public/client/client.js`** (77 lines): VERSION v33  
  wait: 25, open_: 27, mount: 30, root: 31, asStore: 33, chip: 35, link: 36, image: 37, gallery: 39, backdrop: 40, about: 41, mail: 42, shop: 43, hooks: 44, inked: 47, check: 48, bring: 49, items: 54, open: 59, closedPage: 72
- **`public/client/link.js`** (50 lines): VERSION v33  
  loader: 16, LINK: 21, store: 22, idOf: 23, read: 24, build: 25, pics: 26, show: 29
- **`public/client/page.js`** (37 lines): VERSION v32c  
  look: 10
- **`public/client/real3d.js`** (26 lines): real3d.js: the second 3D, for the client page, for checking a new design, and for making the client's pictures.  
  canShow: 3, LOOK: 6, viewer: 7, show: 9, hide: 10, start: 11, wide: 18
- **`public/client/zip.js`** (14 lines): zip.js: packs pictures into one file. They are already small, so nothing is squeezed.  
  size: 11
- **`public/computer/look.js`** (13 lines): computer/look.js: only the places on a computer. The theme is in theme/theme.js
- **`public/downloads.js`** (19 lines): VERSION v33  
  saveFile: 7, clean: 11, fileName: 12, breathe: 14, clear: 16, sizeText: 18
- **`public/gallery.js`** (103 lines): VERSION v33  
  LIFE_IDS: 12, inOrder: 14, viewOf: 15, makeGallery: 19, stage: 20, beside: 21, inSight: 22, thumbs: 23, more: 31, views: 35, glide: 36, hello: 43, wayBack: 44, words: 52, firstTip: 54, near: 57, still: 59, show: 60, slide: 67, setMode: 73, large: 81, hasCompare: 85, seen: 89
- **`public/history.js`** (46 lines): VERSION v33  
  VERSIONS: 3, NEXT: 44
- **`public/icons.js`** (4 lines): icons.js: the small line icons, the same on every screen.  
  ICON: 3
- **`public/index.html`** (248 lines): styles and page
- **`public/keyline.js`** (78 lines): VERSION v33  
  NAMES: 13, keylineSvg: 17, flat: 18, text: 19, names: 20, booth: 64
- **`public/life.js`** (25 lines): VERSION v33  
  LIFE: 4, SHOOT: 5, LIKE: 7, prompt: 9, real: 11, scene: 13, square: 20
- **`public/live/door.js`** (24 lines): door.js: the door of the tool on the internet. You come in with your Google account, a friend with a link you made. Nothing of the tool is loaded befo  
  started: 3, enter: 4, invited: 7, open: 11, forget: 20
- **`public/loader.js`** (31 lines): loader.js: the one loading picture for every screen. The product, one big line, a bar with the time on its right, and one small line to read.  
  FACTS: 2, times: 4, makeLoader: 6, note: 10, stop: 11, tick: 12
- **`public/materials.js`** (25 lines): materials.js: what the pack is made of. Standard is the clean look every product starts with.  
  MATERIALS: 2, STANDARD: 3, FEEL: 4, applyMaterial: 10, feelShader: 15
- **`public/names.js`** (28 lines): VERSION v33  
  BOX_NAMES: 6, tidy: 7, namesOn: 8, ORDER: 16, panelSizes: 17, namesPicture: 18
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
- **`public/parts/settings.js`** (68 lines): settings.js: More settings on Edit. Product, light and shadow, picture and PDF. Backup is in studio.js.  
  press: 12, startSettings: 15, number: 17, dial: 34, fillShadow: 35, oldLooks: 38, fillLook: 39, fillMaterial: 48, balls: 49, fill: 55
- **`public/parts/share.js`** (107 lines): VERSION v33  
  plainText: 13, nameLink: 14, linkOf: 15, steady: 17, wait: 19, startShare: 22, shares: 23, wants: 25, newest: 26, shareOf: 27, isOn: 28, mark: 30, late: 31, plain: 32, forReal: 33, cardOf: 36, pack: 37, save: 46, later: 49, sync: 50, share: 64, link: 70, copy: 76, allOf: 89, pickT: 93, rename: 95, loading: 99
- **`public/parts/waiting.js`** (17 lines): waiting.js: the tab on Edit when a client answered. Yellow: a change is asked. Green: approved. It stays, whatever product is open, until you press th  
  makeWaiting: 8
- **`public/pdf.js`** (119 lines): VERSION v33  
  longDate: 11, savePdf: 13, shape: 17, text: 18, stroke: 25, frame: 26, paper: 40, cell: 41, sides: 51, folds: 61, label: 68, sheets: 85
- **`public/phone/back.js`** (6 lines): back.js: the Back button of the phone closes what is open: the menu or the large photo.  
  open: 2, layer: 4, back: 5
- **`public/phone/big.js`** (30 lines): big.js: a tap on the photo shows it large on a dark screen. Two fingers zoom, two taps too. Close: the cross, a swipe up or down, or Back.  
  zoomOut: 5, makeBig: 7, near: 11, shut: 12
- **`public/phone/look.js`** (52 lines): VERSION v32c
- **`public/phone/rail.js`** (81 lines): VERSION v32b  
  makeRail: 8, active: 11, place: 14, load: 27, quick: 35, near: 39, grip: 49, give: 50, down: 57
- **`public/phone/sheet.js`** (14 lines): sheet.js: a small panel that comes up from the bottom of the phone with a few choices. A tap outside or Back closes it.  
  makeSheet: 4, shut: 6
- **`public/phone/shell.js`** (52 lines): VERSION v32b  
  makeShell: 9, shut: 15, stay: 37
- **`public/picker.js`** (46 lines): picker.js: the colour picker (square, rainbow strip, code). Opens for every colour box in the tool.  
  toRgb: 5, toHex: 6, fromHex: 7, read: 8, show: 13, open: 22, close: 28, drag: 30, startPicker: 34
- **`public/pictures.js`** (15 lines): pictures.js: the one place that makes product pictures. Always square, the whole product inside, no background.  
  picture: 5, asCanvas: 12, asPng: 13
- **`public/product.js`** (144 lines): product.js: the one window for adding a product, updating its design and adding a size.  
  nice: 14, smallOf: 15, startProductWindow: 17, STEPS: 19, update: 20, done: 21, leftOver: 22, keep: 23, draw: 26, next: 34, head: 37, keylineButton: 38, asProduct: 39, widthField: 41, forReal: 42, PANES: 43, moved: 102, take: 106, open: 128, close: 136, edited: 137
- **`public/products.js`** (99 lines): products.js: the left side. One folder per client; products and folders can be dragged into any order.  
  groupOf: 12, folderOf: 13, startProducts: 16, live: 18, folders: 19, inside: 20, closeMenu: 23, menu: 24, dots: 29, field: 31, only: 38, dragged: 41, landing: 42, place: 47, mates: 52, told: 54, wideRow: 68, circles: 69, lines: 74, draw: 81
- **`public/report.js`** (31 lines): report.js: messages, progress and the crash report. Nothing is sent anywhere by itself.  
  steps: 3, note: 4, quiet: 13, crash: 16, close: 21
- **`public/shadow.js`** (98 lines): shadow.js: the shadow and the reflection on the table.  
  SHADOWS: 6, KIND: 7, samples: 11, tableShadow: 19, area: 24, strength: 31, tableMirror: 67, target: 68
- **`public/shapes.js`** (37 lines): VERSION v33  
  SHAPES: 9, shapeOf: 33, fits: 35, shapeFor: 36
- **`public/sides.js`** (32 lines): VERSION v33  
  SIDE_NAMES: 5, sideName: 6, fullName: 7, facing: 9, bareSide: 15, places: 17, sidesOf: 24
- **`public/store.js`** (30 lines): store.js: keeps products and pictures in your own space online.  
  browserStore: 3, open: 4, liveStore: 20, send: 22, openStore: 29
- **`public/studio.js`** (361 lines): VERSION v33  
  press: 46, pause: 48, FIRST: 50, READY_MADE: 51, madeFrom: 52, MAKER: 53, share: 54, sheets: 56, lock: 66, savedText: 70, changed: 71, paused: 72, write: 73, picture: 87, past: 90, keep: 91, change: 92, undoT: 99, offerUndo: 100, undo: 102, getSheet: 107, sides: 113, show: 114, card: 123, makeCard: 124, clientIds: 125, imagesT: 126, remember: 130, lastSeen: 131, loading: 133, loaded: 137, inTime: 138, openIt: 140, CLEAN: 142, fillTry: 143, GREY: 144, openProduct: 145, whole: 152, remove: 153, copyOf: 154
- **`public/studiolight.js`** (24 lines): studiolight.js: the room of light around the pack (what shines and reflects on it), and the small light control in More settings.  
  studioRoom: 5, lobe: 7, lights: 8, lightDial: 15, show: 18, turn: 19
- **`public/theme/fresh.js`** (13 lines): VERSION v32b  
  read: 3, keepFresh: 5
- **`public/theme/glide.js`** (28 lines): VERSION v32c  
  EASE: 3, breathe: 6, wobble: 14, glideIn: 17, chosen: 18
- **`public/theme/theme.js`** (28 lines): VERSION v32c
- **`public/viewer.js`** (362 lines): VERSION v33  
  pose: 16, POSES: 18, ease: 23, MODES: 27, DEFAULT_LOOK: 34, createViewer: 39, lamps: 52, grain: 61, uWhite: 63, MAKE: 88, solid: 89, shape: 90, setBoard: 96, fold: 101, foldBox: 107, applyMix: 133, getFolds: 141, setFolds: 142, foldsFor: 143, fitDistance: 144, withLabels: 149, fillPhone: 151, moveCamera: 158, aimLights: 170, applyLook: 180, wallLine: 190, paint: 197, draw: 198, picture: 203, sharp: 204, resize: 205, frame: 214, pressed: 243, VIEWS: 248, viewOf: 249, LEFT: 250, quiet: 252, hold: 253, setMix: 254, size: 255
- **`public/words.js`** (9 lines): VERSION v33  
  longDate: 3, safeName: 4, thing: 5, intoView: 8
