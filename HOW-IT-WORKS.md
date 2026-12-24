# How it works
Read this page first. Then open only the one or two files a change needs.

## The switchboard
`public/parts.js` has one line for every feature. Write `on: false` and that feature is gone, with its button. Nothing else changes.

| Feature | File |
|---|---|
| Background | `parts/background.js` |
| Download all images, Detailed PDF | `parts/downloads.js` (the PDF pages: `pdf.js`) |
| About this product | `parts/about.js` |
| Approve, Ask for a change | `parts/answer.js` |
| Compare size | `parts/compare.js` |
| Online store page | `parts/onlinestore.js` |
| Yellow tab for a waiting change | `parts/waiting.js` |
| Share with client | `parts/share.js` |
| More settings | `parts/settings.js` |
| Invite a friend, Install app | `parts/invite.js`, `parts/install.js` |

## The base (change rarely)
| What | File |
|---|---|
| Page and all styles | `index.html` |
| Joins everything on Edit | `studio.js` |
| Product area and side photos | `gallery.js` |
| Product list | `products.js` |
| Add and update window | `product.js` |
| 3D, light, folding | `viewer.js`, `panels.js`, `can.js`, `bottle.js`, `booth.js` |
| Client link | `client/link.js`, `client/client.js`, `client/page.js` |
| Saving | `store.js`, and the server: `functions/[[path]].js` |
| Sign in | `live/door.js` |
| Version names | `history.js` |

## The client link
It must never load a file that is behind the sign-in (the list in `_routes.json`). Test it in a private window.

## Email when a client answers
In Cloudflare, add the variable `MAIL_KEY` (a Resend key). Without it, everything else works.

## To add a feature
1. One new file in `parts`. 2. One line in `parts.js`. 3. Its version line in `history.js`.
