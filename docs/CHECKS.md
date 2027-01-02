# CHECKS: check only what changed

**The rule:** one button changed, one button is checked, with the things it touches. One page changed, one page is checked. What is finished is not checked again.

| What changed | Check | Do not check |
|---|---|---|
| One word or icon | It stands there on one phone and one computer screen | Everything else |
| One button | Click it once. See what it does, and that a second click does no harm | Other buttons |
| One part in the folder parts | The part, on every screen where it stands (see the table below) | Other parts, other products |
| One kind of product | 3D view, Flat view, Keyline, once round, the PDF. The QR code is a square | Other products |
| A new kind of product | The same, Add product, one client link, one old product opens | All old products |
| Only `phone/look.js` | The changed screen at 360 and 390 wide | The computer |
| Only `computer/look.js` | The changed screen at 1000 and 1400 wide | The phone |
| `theme/theme.js` | Edit and Client page, phone and computer, one look each | Downloads, server |
| The update window | One whole update, first click to last. Watch the seconds between the steps | Other pages |
| Share, or a file of the client link | One link **without sign-in**, phone and computer | Edit |
| `gallery.js`, `viewer.js` | One box and one can or bottle, on Edit and in a link. Pictures of the finished pages compared | PDF, server |
| `store.js`, the server | Save, refresh, still there. One link. Sign out | Look of the pages |
| Only documents | `docs/tidy.py` | The tool |

## Where each part stands

| Part | Edit | Client page | Client link | Store page |
|---|---|---|---|---|
| Background, Downloads | yes | yes | yes | |
| About, Send feedback | | yes | yes | |
| Compare size | yes | yes | yes | |
| More settings, Upload new version, Add product | yes | | | |
| Share | yes | yes | only the phone's own share | |
| Product list | yes | round pictures | no, one link is one product | |

## Walk through these screens in the code, before he sees them
For each one: phone app, phone browser, tablet, computer. With a **short and a very long name**, with **one and many products**, with the option **on and off**.

1. Opening and loading · 2. Edit · 3. Client page · 4. Client link · 5. Store page · 6. 3D, Flat view, Keyline · 7. Every small picture, Compare size, Before and after · 8. Large photo · 9. Menu · 10. About, More settings · 11. Share · 12. Update window, every step · 13. Invite, Version history, Sign out · 14. Downloads, PDF, messages

**He points at one fault:** find the reason, search all files for the same reason, correct all in one go, and tell him what else was found.

## What leaves the tool: walk it to the end
Link, WhatsApp picture, email, download, PDF, copied text. For each one, with the **second** product of a client open, never only the first:
1. Is it the product that was open? In the picture, the name and the page that opens?
2. Do all buttons for the same job give the same result?
3. If something is not ready yet: nothing or a neutral name, never another product.
4. What does the receiver see that he should not see?

## Every time, whatever changed
1. `docs/tidy.py` and `docs/guard.py`. They take a second.
2. Look at what the **person really sees**, not only at what the code reports.
3. Say plainly what was not checked.

**Only the owner can check:** the feel of the finger, a real phone, WhatsApp, the installed app.
**What was checked before:** `TEST-LOG.md`.
