# Little Learners

Eight gentle learning mini games for 3–4 year olds, made for an iPhone home screen.
Each game has 3 rounds, up to 4 big picture choices, and one right answer. Everything is spoken slowly, with a short pause after each sentence.

| Game | Learns |
|---|---|
| What doesn't belong? | Odd one out, told as a short story (jobs and uniforms, farm, sea, space, subway, festivals…) |
| Story questions | Who / what / where / when / how / why |
| Feelings & hellos | Emotions and everyday greetings |
| Find the pair | Mommy & baby animals, opposites |
| Memory match | Flip two cards to find a pair (4, 6, then 8 or 10 cards) |
| Count & add | Counting, adding and taking away up to 10 |
| ABC & spelling | Letters, spelling words up to 6 letters, writing letters with numbered strokes and arrows |
| Chinese writing 寫字 | Traditional characters of 5 strokes or fewer, all spoken in Cantonese: watch each numbered stroke with arrows, then write it |

It is a plain static site (no build step): `index.html`, `manifest.webmanifest`, `sw.js` (offline cache), `icons/`, `vendor/`.

## Put it on GitHub Pages

1. Create a new repository on GitHub (for example `little-learners`), then from this folder:
   ```sh
   git remote add origin https://github.com/YOUR-NAME/little-learners.git
   git push -u origin main
   ```
2. On GitHub: **Settings › Pages › Build and deployment › Source: Deploy from a branch**, branch **main**, folder **/ (root)**, then Save.
3. After a minute the site is live at `https://YOUR-NAME.github.io/little-learners/`.

## Add it to the iPhone home screen

Open the site in **Safari**, tap **Share › Add to Home Screen**. It opens full screen with its own icon and works offline after the first visit.

## Voices (grown-ups: press and hold ⚙️ on the home page)

- English uses the phone's US English voice at a slow speed (Slowest / Slow / Normal). Phones don't offer a New York-accent voice; downloading an "Enhanced" voice in **Settings › Accessibility › Spoken Content › Voices › English** sounds warmest.
- Chinese is spoken in **Cantonese**. If no Cantonese voice is installed, add one in **Settings › Accessibility › Spoken Content › Voices › Chinese (Hong Kong)** (for example Sinji).
- No sound? Check the ringer switch and volume.

## Updating

Edit the files and push. The app fetches fresh files when online. If you change the list of cached files, bump the cache name in `sw.js`.

## Credits

- Stroke order: [Hanzi Writer](https://hanziwriter.org) (MIT) and its character data from Make Me a Hanzi (Arphic Public License, see `vendor/hanzi/ARPHICPL.TXT`). The data follows mainland stroke order, which matches Hong Kong order for these simple characters with few exceptions.
- Pictures are the phone's built-in emoji.
