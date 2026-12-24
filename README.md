# Little Learners

Gentle learning games for 3–4 year olds, made for an iPhone home screen. The home page has four worlds:

- **Play & learn**: the nine learning games below. Each has 3 rounds, up to 4 big picture choices, and one right answer.
- **Build (Monster Fruit Farm)**: a living farm map (animals walk, ducks swim, bees fly, the purple monster rolls along the road and crosses the pond once the bridge is built). Tap a house to play: the strawberry **supermarket** (shopping list), the **bee hive** (copy a honeycomb picture, 3 to 6 hexagons in honey, orange, purple, pink, green and wax; 21 cards; the next spot is white with a blue edge), the **carrot house** (block building with squares, roofs, arches, circles, pentagons and columns; 17 models; Next goes 3, 4, 5 blocks), the **strawberry patch** (dig, sow, water, sunshine, bees, then pick and count; it stays grown on the map), the **mushrooms** (a little shed with a 1 2 3 sign; mushroom math: 3 rounds from counting with a pointing-hand hint, dragging mushrooms into number baskets (3 to 9 in all), halves (slice it, see 1/2 on each half, then tap or drag a half to the monster; share by tapping or dragging onto the plates), and adding or taking away up to 9), the **pumpkin kitchen** (10 dishes, each with its own steps: find the ingredients (the next one glows; tap or drag it into the basket), slide down to cut 3 times (the knife shows a slow slice at the next cut line; the pieces keep their size), tap or drag into a bowl or pan, pour into the muffin tin, stir the pot (a faint round arrow shows the motion), flip the pancake or bake, then serve) and the watermelon **gas station** (line up 4, then 5 vehicles in order; 30 vehicles). Tap a dotted spot to build: train and race tracks come in many styles (ovals, figure 8s, loops, wavy roads) from 5 to 8 pieces, plus a bridge, barn and princess house. Once a track is built, the side-view steam train or race car runs a slow lap. The next piece always glows softly.
- **My Day**, in the order of a day: brush teeth (paste, top teeth, bottom teeth, rinse), toilet time (practise the order: wee or poo, pants down, lid up and stand / sit and wait, ask Mama to wipe, pants up, flush, wash hands), café (drink, treat, pay, enjoy), supermarket (shopping list), Places & parties (fire station, winter, Lunar New Year, beach, under the sea, Halloween, airport, ice cream, Christmas; finished scenes move gently), and a hands-on baby bath (rub soap in circles, shampoo the hair, rinse with the shower, wrap the towel, rub lotion, then pajama top and pants).
- **Draw & color**: three rounds: trace a line (a different one each time: S bends, a diagonal, a loop, rows of half loops) so 3 or 4 random letters climb a coconut tree, draw a shape (a round coconut or a square window), then color the picture: tap a shape to fill it, or scribble inside it.

Everything is spoken slowly, with a short pause after each sentence.

| Game | Learns |
|---|---|
| What doesn't belong? | Odd one out, told as a short story (jobs and uniforms, farm, sea, space, subway, festivals…) |
| Story questions | Who / what / where / when / how / why |
| Feelings & hellos | Emotions and everyday greetings |
| Find the pair | Mommy & baby animals, opposites |
| Memory match | Flip two cards to find a pair (4 cards; grown-ups can pick 6, 8 or 10) |
| Sort it out | Drag (or tap, then tap) each thing to its place, and it lands in its own spot in the picture: dinosaurs to the volcano land, sea animals to the sea, farm or wild, sky or road, fruit or vegetable |
| Count & add | Counting, adding and taking away up to 10 |
| ABC & spelling | Letters, spelling words up to 6 letters, writing letters with numbered strokes and arrows, and spoken cues for each stroke ("Straight down", "Across", "Curve around") |
| Chinese writing 寫字 | Traditional characters of 5 strokes or fewer, all spoken in Cantonese: watch each numbered stroke with arrows, then write it |

It is a plain static site (no build step): `index.html`, `worlds.js` (the Build, My Day and Draw worlds), `art.js` and `art2.js` (their drawings), `manifest.webmanifest`, `sw.js` (offline cache), `icons/`, `vendor/`, and `social-preview.png` (the picture shown when the link is shared).

## Support for children with autism, ADHD or hyperlexia

Grown-ups: press and hold ⚙️ on the home page. Everything is saved only on the phone.

| Setting | What it does | Default |
|---|---|---|
| “First, then” picture strip | Shows each round at the top, then the star at the end | On |
| Same rounds every time | Turns off the random order (Chinese writing stays on the same characters) | Off |
| Quiet mode | No chimes or motion, plain colors, a softer voice | Off |
| Waiting bar | A bar fills up while the child waits | Off |
| Movement break | Jump, stretch or breathe between games | Off |
| Rounds per game | 2 or 3 | 3 |
| Memory match cards | 4, 6, 8 or 10 cards in every round | 4 |
| Simple, literal language | Short sentences with names, no sound words or idioms | On |
| Errorless learning | After one wrong tap, the other answers fade and the right one glows | Off |
| Answer choices | 2, 3 or 4 | 4 |
| Tap any word to hear it | Words in the question and under answers speak when tapped | On |
| Text first | Big words under every picture; each sentence lights up as it is read | Off |
| Games to show | Hide games from Play & learn | All shown |
| Worlds to show | Hide Build, My Day or Draw & color from the home page | All shown |
| Carrot house blocks | Start block building with 3, 4 or 5 blocks | 3 |
| Feelings photos | Add real faces for happy, sad, angry, scared, surprised, sleepy; the Feelings game uses them | — |
| Progress log | Rounds by game, questions missed most, recent rounds; can be cleared | — |

## Put it on GitHub Pages

1. Create a new repository on GitHub (for example `little-learners`), then from this folder:
   ```sh
   git remote add origin https://github.com/YOUR-NAME/little-learners.git
   git push -u origin main
   ```
2. On GitHub: **Settings › Pages › Build and deployment › Source: Deploy from a branch**, branch **main**, folder **/ (root)**, then Save.
3. After a minute the site is live at `https://YOUR-NAME.github.io/little-learners/`.
4. For the repository's own preview card: **Settings › General › Social preview › Edit**, upload `social-preview.png`.

Anything that moves to a new spot (supermarket cart, café table, ice cream, party places, kitchen ingredients, mushrooms) can be dragged there or tapped.

## Add it to the iPhone or iPad home screen

Open the site in **Safari**, tap **Share › Add to Home Screen**. It opens full screen with its own icon and works offline after the first visit.

On an iPad (mini or regular) the whole app is zoomed up to fill the screen. It looks best held upright (portrait); sideways it shows as a centred column.

## Voices (grown-ups: press and hold ⚙️ on the home page)

- English uses the phone's US English voice at a slow speed (Slowest / Slow / Normal). Phones don't offer a New York-accent voice; downloading an "Enhanced" voice in **Settings › Accessibility › Read & Speak (older iPhones: Spoken Content) › Voices › English** sounds warmest.
- Chinese is spoken in **Cantonese**. If no Cantonese voice is installed, add one in **Settings › Accessibility › Read & Speak (older iPhones: Spoken Content) › Voices › Chinese (Hong Kong)** (for example Sinji).
- No sound? Check the ringer switch and volume.

## Updating

Edit the files and push. The app fetches fresh files when online. If you change the list of cached files, bump the cache name in `sw.js`.

## Credits

- Stroke order: [Hanzi Writer](https://hanziwriter.org) (MIT) and its character data from Make Me a Hanzi (Arphic Public License, see `vendor/hanzi/ARPHICPL.TXT`). The data follows mainland stroke order, which matches Hong Kong order for these simple characters with few exceptions.
- Pictures are the phone's built-in emoji.
