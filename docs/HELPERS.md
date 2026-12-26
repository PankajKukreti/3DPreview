# HELPERS: which work goes to another tool

**Why:** heavy new work takes long and uses much credit. Other tools do some of it well. The joining stays in one hand.

| Work | Goes to | Why |
|---|---|---|
| A new page that stands alone | Google AI Studio | It gives a finished page from one ready text |
| Looking at a screen recording | Google AI Studio | It can watch a video and list what looks wrong |
| Real-life pictures, backgrounds, logos as ideas | ChatGPT | It makes pictures |
| Feel of the finger, real phone | The owner | No program can feel it |
| 3D, exact sizes, keylines, joining, saving, server, zip | Stays here | One hand must know how all fits together |

**Never give away:** client designs, client names, keys, passwords. Use a plain sample picture.

## Ready text for a new page
> Build one page as one HTML file with plain JavaScript. No outside files, no internet calls.
> **Job:** (one line, for example: move and zoom a picture under a frame)
> **It gets:** (a picture, lines, a name). **It gives back:** (a picture, the zoom, the place)
> **Look:** background #E6E6E6, text #1D2320, chosen #F5DC8C with a line #E3C25A, main button #FBF2D5, thin lines #E0E5E2. No black boxes, no green.
> **Phone and computer:** works with a finger and with a mouse, from 360 wide.
> **Behaviour:** nothing jumps, what I hold follows my hand, every wait says what is happening.
> **Demo:** show it with your own plain sample picture.

## Ready text for checking a recording
> Watch this recording of my tool. List only faults, each with the second when it happens: empty moments, jumps, things that overlap, a word that differs for the same thing, a button that does nothing, a wait without a message. Do not suggest new features.

## Joining a page from outside
1. Read all of it. Take only the page itself: no names of other tools, no internet calls.
2. Our buttons, boxes and switches replace its own. See the table of pieces in `READ FIRST - one page.md`.
3. It gets its own room on the page (shadow root), so styles cannot mix.
4. It is loaded only when it is opened.

## What we made this way
| Part | File |
|---|---|
| Moving a picture under the keyline | `parts/place.js` |
| Old and new design with a line to pull | `parts/oldnew.js` |

## New ways to be faster
Write every new way here, with what it saved.

| Way | What it saved |
|---|---|
| Heavy new page from outside, joined here | 45 minutes became 22 |
| Use what the phone can already do (swipe, zoom, share) | 85 minutes became 8 |
| One file for one thing | One correction instead of four |
| Small zip with only changed files | Upload in one step |
| Small programs instead of looking by hand (`docs/guard.py`, `docs/tidy.py`) | Nothing gets lost, the map is always right |
| Read one note, change one file, check one thing (`START HERE.md`) | No reading of the whole rule book |
| Breaking a part on purpose | Shows in minutes what depends on what |
