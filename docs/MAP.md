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
| Look: places, sizes, spaces | `public/phone/look.js` | 2 |
| Order of the parts | `public/client/page.js` | 32 |
| Swipe, and turning on the product | `public/phone/rail.js` | 7 |
| Large photo | `public/phone/big.js` | 7 |
| Panel with the download choice | `public/phone/sheet.js` | 4 |
| Menu, share icon | `public/phone/shell.js` | 8 |
| Product size on the screen | `public/viewer.js` | 149 |
| White page or link does not open | `public/client/link.js` | 24 |

### Online store page
| Part | File | Line |
|---|---|---|
| Look | `public/client/page.js` | 27 |
| Text, stars, price | `public/parts/onlinestore.js` | 13 |

### Edit, and your own Client page
| Part | File | Line |
|---|---|---|
| Look: places, sizes, spaces | `public/phone/look.js` | 2 |
| Product list | `public/products.js` | 74 |
| Bottom line and right part | `public/index.html` | 184 |

## 2. COMPUTER

### Client page (what the client opens)
| Part | File | Line |
|---|---|---|
| Look: places | `public/computer/look.js` | 2 |
| Narrow product strip | `public/client/page.js` | 17 |
| Order of the parts | `public/client/page.js` | 32 |
| White page or link does not open | `public/client/link.js` | 24 |

### Online store page
| Part | File | Line |
|---|---|---|
| Look | `public/index.html` | 63 |
| Text, stars, price | `public/parts/onlinestore.js` | 13 |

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
| Version history text | `public/history.js` | 2 |

### Your own Client page
| Part | File | Line |
|---|---|---|
| Round product pictures | `public/products.js` | 69 |
| Change between Edit and Client page | `public/studio.js` | 241 |

## 3. SAME ON BOTH (one change, both change)

### Parts
| Part | File | Line |
|---|---|---|
| Background | `public/parts/background.js` | 11 |
| Downloads: images, PDF | `public/parts/downloads.js` | 12 |
| About, sizes | `public/parts/about.js` | 10 |
| Compare size | `public/parts/compare.js` | 17 |
| Approve, Ask for a change | `public/parts/answer.js` | 8 |
| Answer tab on Edit | `public/parts/waiting.js` | 8 |
| Share link | `public/parts/share.js` | 21 |
| 3D view, Flat view, Keyline | `public/gallery.js` | 14 |
| Turning, camera, light | `public/viewer.js` | 156 |
| Loading screen | `public/loader.js` | 6 |

### Look and words
| Part | File | Line |
|---|---|---|
| Theme: colours, buttons | `public/theme/theme.js` | 2 |
| Older shared look | `public/index.html` | 11 |
| Saving message | `public/parts/chip.js` | 4 |
| Send feedback | `public/parts/feedback.js` | 7 |
| Icons | `public/icons.js` | 3 |
| Words and dates | `public/words.js` | 2 |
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
- **`public/booth.js`** (101 lines): booth.js: the promotion booth (counter, two poles, header) with a person beside it and height lines.  
  BOOTH: 7, setBooth: 9, boothPanels: 12, spot: 17, slab: 23, PERSON_HALF: 28, personShape: 29, tidy: 36, makeBooth: 37, plate: 43, mats: 51, strips: 60, grey: 68, height: 71, parts: 78, block: 80, shape: 83, face: 89, extras: 90
- **`public/bottle.js`** (122 lines): bottle.js: the handle bottle (1 kg). The body is shaped from photos, the label from its keyline.  
  BOTTLE_PANELS: 7, OUTLINE: 9, FOLDS: 10, smooth: 13, curve: 14, distance: 17, slim: 25, proud: 26, flat: 27, solid: 29, front: 30, bodyGeometry: 32, quad: 47, heading: 59, path: 60, DROP: 65, drop: 66, makeBottle: 68, lathe: 74, cols: 84, strips: 90, shape: 104, outline: 111
- **`public/can.js`** (103 lines): can.js: the metal can. One label wraps round soft corners; rims, lid, handle and cap are metal.  
  CAN_PANELS: 7, CORNERS: 8, heading: 11, TURN: 12, path: 14, spot: 20, sweep: 22, plate: 28, handleShape: 33, makeCan: 38, capMat: 41, cols: 63, strips: 69, shape: 79, outline: 87
- **`public/client/client.js`** (76 lines): client.js: the page a client opens by link. It is put together from the same pieces as your tool.  
  wait: 24, open_: 26, mount: 29, root: 30, asStore: 32, chip: 34, link: 35, image: 36, gallery: 38, backdrop: 39, about: 40, mail: 41, shop: 42, hooks: 43, inked: 46, check: 47, bring: 48, items: 53, open: 58, closedPage: 71
- **`public/client/link.js`** (45 lines): link.js: opens the client page from a shared link, and keeps it up to date by itself.  
  loader: 11, LINK: 16, store: 17, idOf: 18, read: 19, build: 20, pics: 21, show: 24
- **`public/client/page.js`** (36 lines): page.js: the client page. Everything both screens share comes from the main tool: its style (the "look" part of index.html),  
  look: 9
- **`public/client/real3d.js`** (26 lines): real3d.js: the second 3D, for the client page, for checking a new design, and for making the client's pictures.  
  canShow: 3, LOOK: 6, viewer: 7, show: 9, hide: 10, start: 11, wide: 18
- **`public/client/zip.js`** (14 lines): zip.js: packs pictures into one file. They are already small, so nothing is squeezed.  
  size: 11
- **`public/computer/look.js`** (13 lines): computer/look.js: only the places on a computer. The theme is in theme/theme.js
- **`public/downloads.js`** (18 lines): downloads.js: pictures and the client PDF. File names and types are chosen here, not by the person.  
  saveFile: 6, clean: 10, fileName: 11, breathe: 13, clear: 15, sizeText: 17
- **`public/gallery.js`** (91 lines): gallery.js: the middle of both screens. Left column: only photos of the product. Top right, small: Flat view, Keyline, Compare size.  
  LIFE_IDS: 9, viewOf: 10, makeGallery: 14, stage: 15, beside: 16, inSight: 17, thumbs: 18, more: 23, views: 26, glide: 27, words: 40, firstTip: 42, near: 45, still: 47, show: 48, slide: 55, setMode: 61, large: 69, hasCompare: 73, seen: 77
- **`public/history.js`** (42 lines): history.js: version names. Add one entry at the top for every update. NEXT holds what is planned.  
  VERSIONS: 2, NEXT: 40
- **`public/icons.js`** (4 lines): icons.js: the small line icons, the same on every screen.  
  ICON: 3
- **`public/index.html`** (248 lines): styles and page
- **`public/keyline.js`** (74 lines): keyline.js: the keyline file for Illustrator. Red lines, panel names, no-print areas and the photo are separate named groups.  
  NAMES: 11, keylineSvg: 15, flat: 16, text: 17, names: 18, booth: 60
- **`public/life.js`** (23 lines): life.js: three real-life pictures for a product. The tool writes the prompt, ChatGPT makes the picture, you add it in the product window.  
  LIFE: 3, LIKE: 5, prompt: 7, real: 9, scene: 11, square: 18
- **`public/live/door.js`** (24 lines): door.js: the door of the tool on the internet. You come in with your Google account, a friend with a link you made. Nothing of the tool is loaded befo  
  started: 3, enter: 4, invited: 7, open: 11, forget: 20
- **`public/loader.js`** (31 lines): loader.js: the one loading picture for every screen. The product, one big line, a bar with the time on its right, and one small line to read.  
  FACTS: 2, times: 4, makeLoader: 6, note: 10, stop: 11, tick: 12
- **`public/materials.js`** (25 lines): materials.js: what the pack is made of. Standard is the clean look every product starts with.  
  MATERIALS: 2, STANDARD: 3, FEEL: 4, applyMaterial: 10, feelShader: 15
- **`public/names.js`** (26 lines): names.js: the names of the panels, printed on the product in Keyline only. One list for every screen and file.  
  BOX_NAMES: 5, tidy: 6, namesOn: 7, ORDER: 15, panelSizes: 16, namesPicture: 17
- **`public/panels.js`** (165 lines): panels.js: the N50 box. Its keyline, panel shapes, red lines and panel names.  
  side: 16, FLAT: 27, PANELS: 29, rectOf: 39, BOARD: 47, insetPolygon: 49, panelGeometry: 60, area: 62, paperGrain: 79, makeCap: 87, flange: 89, keyLines: 106, lines: 107, lineGeometry: 116, draw: 122, LABELS: 134, labelSpot: 140, makeSign: 144, makeLabels: 152, group: 153
- **`public/parts.js`** (21 lines): parts.js: the switchboard. Every feature is one file in the parts folder and one line here.  
  PARTS: 3, isOn: 19, hidden: 20
- **`public/parts/about.js`** (22 lines): about.js: what the product is, its sizes, the date and who designed it.  
  makeAbout: 10, sizes: 11
- **`public/parts/answer.js`** (35 lines): answer.js: Approve design or Ask for a change. Every button here really works, on your screen and on the client's.  
  makeAnswer: 8, settled: 10, card: 11, answer: 12, approve: 26
- **`public/parts/background.js`** (44 lines): background.js: six backgrounds, the most used first. What is selected is what you see and what you download.  
  PLAIN: 6, light: 7, icon: 8, makeBackground: 11, kind: 12, colour: 18, pick: 19, learn: 20, draw: 21, apply: 26, tone: 33, WORD: 35
- **`public/parts/chip.js`** (16 lines): chip.js: the one message, bottom centre: what it is about, and what is happening. It never jumps: the same message changes its words.  
  makeChip: 4
- **`public/parts/compare.js`** (47 lines): compare.js: the product beside something everybody knows, both at their true size. A hand for small packs, a person for big ones.  
  hand: 6, person: 7, trim: 10, makeCompare: 17, shown: 18, sizeOf: 19, draw: 20, open: 29, make: 33, fresh: 35, file: 37, close: 38, picture: 41
- **`public/parts/downloads.js`** (58 lines): downloads.js: Download images, Download detailed PDF, and only the picture you see. Every step says which product and what is happening.  
  wait: 8, phone: 9, makeDownloads: 12, lock: 14, appleSave: 27, images: 31
- **`public/parts/feedback.js`** (16 lines): feedback.js: Send feedback opens the email of the phone or computer, with the product and its link already written.  
  makeFeedback: 7
- **`public/parts/install.js`** (9 lines): install.js: Install app. Chrome and Edge can put the tool on the desktop with its own icon. The line shows only when that is possible.  
  start: 3
- **`public/parts/invite.js`** (24 lines): invite.js: Invite a friend. One link for one person, with full access. Only you see this part.  
  MAIL: 6, start: 7, shut: 11, draw: 12, open: 21
- **`public/parts/onlinestore.js`** (30 lines): onlinestore.js: how the product looks in an online store. It is the client page itself: same photos, same product, same buttons.  
  LOREM: 7, STARS: 9, makeStore: 13, fill: 20
- **`public/parts/settings.js`** (68 lines): settings.js: More settings on Edit. Product, light and shadow, picture and PDF. Backup is in studio.js.  
  press: 12, startSettings: 15, number: 17, dial: 34, fillShadow: 35, oldLooks: 38, fillLook: 39, fillMaterial: 48, balls: 49, fill: 55
- **`public/parts/share.js`** (106 lines): share.js: one link for each client, kept up to date by itself. Sharing starts with the product you have open.  
  plainText: 12, nameLink: 13, linkOf: 14, steady: 16, wait: 18, startShare: 21, shares: 22, wants: 24, newest: 25, shareOf: 26, isOn: 27, mark: 29, late: 30, plain: 31, forReal: 32, cardOf: 35, pack: 36, save: 45, later: 48, sync: 49, share: 63, link: 69, copy: 75, allOf: 88, pickT: 92, rename: 94, loading: 98
- **`public/parts/waiting.js`** (17 lines): waiting.js: the tab on Edit when a client answered. Yellow: a change is asked. Green: approved. It stays, whatever product is open, until you press th  
  makeWaiting: 8
- **`public/pdf.js`** (118 lines): pdf.js: the client PDF. A4 landscape: 1 the product, 2 the design on its keyline, 3 the keyline only.  
  longDate: 10, savePdf: 12, shape: 16, text: 17, stroke: 24, frame: 25, paper: 39, cell: 40, sides: 50, folds: 60, label: 67, sheets: 84
- **`public/phone/back.js`** (6 lines): back.js: the Back button of the phone closes what is open: the menu or the large photo.  
  open: 2, layer: 4, back: 5
- **`public/phone/big.js`** (30 lines): big.js: a tap on the photo shows it large on a dark screen. Two fingers zoom, two taps too. Close: the cross, a swipe up or down, or Back.  
  zoomOut: 5, makeBig: 7, near: 11, shut: 12
- **`public/phone/look.js`** (51 lines): phone/look.js: only the places on a phone. Top to bottom, little space. The theme is in theme/theme.js
- **`public/phone/rail.js`** (91 lines): rail.js: the pictures on a phone, in one row. One of them is the real 3D.  
  makeRail: 7, active: 10, place: 13, load: 26, quick: 34, near: 38, down: 67
- **`public/phone/sheet.js`** (14 lines): sheet.js: a small panel that comes up from the bottom of the phone with a few choices. A tap outside or Back closes it.  
  makeSheet: 4, shut: 6
- **`public/phone/shell.js`** (31 lines): shell.js: what stands around the photo on a phone: the menu behind the three lines, and the share icon.  
  makeShell: 8, shut: 14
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
- **`public/shapes.js`** (30 lines): shapes.js: the product shapes the Studio knows. A design is matched to a shape by the size of its artboard.  
  SHAPES: 7, shapeOf: 26, fits: 28, shapeFor: 29
- **`public/sides.js`** (30 lines): sides.js: the names of the sides, which side faces you, and which sides have a design on them. Used by every screen, the pictures and the PDF.  
  SIDE_NAMES: 4, fullName: 5, facing: 7, bareSide: 13, places: 15, sidesOf: 22
- **`public/store.js`** (30 lines): store.js: keeps products and pictures in your own space online.  
  browserStore: 3, open: 4, liveStore: 20, send: 22, openStore: 29
- **`public/studio.js`** (357 lines): studio.js: joins the screen to the box. One product is open at a time and every change saves itself.  
  press: 43, pause: 45, FIRST: 47, READY_MADE: 48, madeFrom: 49, MAKER: 50, share: 51, sheets: 53, lock: 63, savedText: 67, changed: 68, paused: 69, write: 70, picture: 83, past: 86, keep: 87, change: 88, undoT: 95, offerUndo: 96, undo: 98, getSheet: 103, sides: 109, show: 110, card: 119, makeCard: 120, clientIds: 121, imagesT: 122, remember: 126, lastSeen: 127, loading: 129, loaded: 133, inTime: 134, openIt: 136, CLEAN: 138, fillTry: 139, GREY: 140, openProduct: 141, whole: 148, remove: 149, copyOf: 150
- **`public/studiolight.js`** (24 lines): studiolight.js: the room of light around the pack (what shines and reflects on it), and the small light control in More settings.  
  studioRoom: 5, lobe: 7, lights: 8, lightDial: 15, show: 18, turn: 19
- **`public/theme/theme.js`** (27 lines): theme.js: one theme for phone and computer. Colours, buttons, views, messages, loading. Change it here and both change.
- **`public/viewer.js`** (360 lines): viewer.js: lights the product, folds or unrolls it, and draws it. The shapes are in panels.js (box) and can.js.  
  pose: 14, POSES: 16, ease: 21, MODES: 25, DEFAULT_LOOK: 32, createViewer: 37, lamps: 50, grain: 59, uWhite: 61, MAKE: 86, solid: 87, shape: 88, setBoard: 94, fold: 99, foldBox: 105, applyMix: 131, getFolds: 139, setFolds: 140, foldsFor: 141, fitDistance: 142, withLabels: 147, fillPhone: 149, moveCamera: 156, aimLights: 168, applyLook: 178, wallLine: 188, paint: 195, draw: 196, picture: 201, sharp: 202, resize: 203, frame: 212, pressed: 241, VIEWS: 246, viewOf: 247, LEFT: 248, quiet: 250, hold: 251, setMix: 252, size: 253
- **`public/words.js`** (8 lines): words.js: the words and dates every screen shares. Read each one aloud: would a normal person say it?  
  longDate: 2, safeName: 3, thing: 4, intoView: 7
