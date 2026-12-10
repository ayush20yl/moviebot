# Matinee

Answer five strange little questions and Matinee picks a film, or an anime, you haven't seen, then shows where to watch it in your country.

Two libraries share the site, switched with the **Movies / Anime** buttons at the top. Movies are hosted by Lumen the peacock; anime by **Kiko**, a little nine-tailed fox spirit, with its own 36-question deck, voice and four outfits (shrine fox, school day, ramen hoodie, moon festival). Each library keeps its own seen list and history. Anime pages live under `#a/` (for example `#a/play`, `#a/library`).

## Run it

1. Get a free TMDB API Read Access Token at https://www.themoviedb.org/settings/api
2. Copy `.env.example` to `.env` and paste the token after `TMDB_TOKEN=`
3. `npm run data` builds the film library (about 7,000 films) and `npm run anime` builds the anime library (about 2,400 Japanese animated series and films). Each takes a few minutes and resumes if interrupted.
4. `npm start`, then open http://localhost:5173

No packages to install; it needs Node 18 or newer.

## How it works

- **Lumen** (`lumen.js`) is the host: a round little peacock, part film critic, all opinions. It is a procedural SVG puppet: body, feather fan, crest, eyes, brows, mouth, arms, hands, props and necklace beads are all damped springs, so moods blend, gestures overshoot and the crest and beads lag behind. It has 14 faces and about 25 gestures, follows your cursor with its eyes, lip-syncs every typed line, and reacts to each answer with a gesture, particles and a sound. It fans its tail when it's proud, sneezes feathers, dances, peeks through its hands, and falls asleep (tail drooping) after 50 seconds alone. Poke it and it reacts, a little more indignantly each time.
- **Outfits**: Peacock (trishul and horn), Chai hoodie (sips from a kulhad), Bansuri hood (plays the flute, third eye opens when it thinks) and Midnight hood (trishul, damru, Om). Each has its own idle routine. Pick one with the round buttons under Lumen; tap the active one again to go back to auto, where Lumen dresses for the time of day and may change costume mid-game to suit your answers. Stored in `matinee-outfit`.
- **Expressions**: besides the usual eyes, Lumen's eyes turn into stars (delighted), hearts (flattered), >< (tickled), spirals (dizzy) or teary eyes (spooked), with face marks that pop up: an anger vein, a sweat drop, blush lines and sparkles.
- **Eyes open, feelings in the eyes**: Lumen keeps its eyes open nearly all the time (about 90%, measured over two simulated minutes per outfit). Highlights grow when it's happy, shrink to pinpoints when it's startled, glisten, and get a little twinkle star when it's pleased. Closed `^ ^` eyes are kept for brief laughs.
- **Little extras**: rub back and forth over Lumen (mouse or finger) to pet it; a shimmer sweeps across its tail every few seconds; sparkles twinkle around it; buttons and answers throw confetti where you tap; small stickers float around the page; speech bubbles bounce when a new line starts.
- **Look**: a peach sticker-book theme (Baloo 2 and Nunito, navy outlines, marigold and peacock teal).
- **Phones**: Lumen draws every other frame if the phone is struggling, re-measures its position only a few times a second, and skips the sticker outline and turning rays (both repaint every frame). The hero loads fewer posters, hover effects become press effects, the layout respects notches, and pokes give a tiny vibration where the browser supports it.
- **Sound** (`sound.js`): small WebAudio blips for Lumen's voice and reactions. Nothing plays until you click or press a key, and the header toggle turns it off (remembered).
- **Five questions, always** (`oracle.js`, `questions.js`): each game deals 5 of the 56 symbolic questions in the deck (2 about the kind of story, 1 on tone, 1 on era, 1 on scope or taste) and shuffles their options. The deck remembers what each visitor has been asked (in localStorage) and deals unseen questions first, so no question repeats for about ten games. Each answer nudges a hidden taste profile: laughs, fear, heart, wonder, puzzles, adrenaline, darkness, warmth, real stories, era, language, length and fame.
- Every film gets the same traits from its TMDB genres, keywords, year, language, runtime and vote count. The pick is a weighted draw from the 15 best matches, and recently shown films are held back, so the same answers lead to different films.
- `scripts/build-data.mjs` pulls the films from TMDB into `data/movies.json` and `data/d/<id>.json`. `scripts/shard-details.mjs` then bundles those details into 512 files in `data/s/` (what the site loads). `npm run data` does both.

## The recommendation engine

`engine.js` does the picking for both libraries; `oracle.js` and `anime-oracle.js` hold each one's settings.

- **What each title is like** comes from `scripts/build-traits.mjs` (run automatically by `npm run data` and `npm run anime`, or alone with `npm run traits`; no network). It reads every TMDB keyword in the cache, including TMDB's tone tags such as "hilarious" or "suspenseful", along with genres, certificate and runtime. From those it scores traits like comedy, fear, heart, wonder, mind, adrenaline, darkness and warmth, plus two warnings: graphic content, and made for small children. Keywords count as supporting evidence (about 0.4 of a genre for films, 0.7 for anime, whose genres are coarse). The result is stored as one digit per trait (`v`) in the library file.
- **Franchises:** films in the same TMDB collection, anime that share a title, and anime films that follow a series are grouped and put in order (`fr`, `fo`). A sequel waits until you've seen what comes before it, then gets a boost. Recap and compilation films are left out, and reboots made many years later count as standalone.
- **Scoring:** a title's score combines its rating confidence (a vote-weighted rating, which leans toward hidden gems if you ask for them), its fit with your answers, and its era, length and language. Fit means how much of what you asked for the title has, minus what you passed over, minus strong traits you never asked for. Rare traits such as sport or music count more, since asking for them says more. Graphic content and small children's films are held back unless your answers point there.
- **Learning:** the answer you pick counts fully, and the three you passed over count a little against their traits. "Not feeling it" pushes titles like that one aside for the rest of the game. Your watchlist, seen list and past turn-downs give a gentle long-term lean.
- **Variety:** the pick is a weighted draw from the strongest dozen, and the shortlist keeps one entry per franchise and no near-duplicates. "More like this" ranks by feel first, then shared genres and tags, era and quality.

In simulated games against the previous engine (13 film and 11 anime "personas", 150 games each), picks matched the persona's taste a little more often (films 71% to 73%, anime 66% to 69%) at the same average rating. Sequels picked before part 1 fell from 182 to 4 (films) and 237 to 20 (anime), and duplicate franchise entries in shortlists from about 870 to 0.

## Handy extras

- **Watchlist:** ♡ on any poster or "Save for later" on a title page. It shows on the home page and under **Lists**, next to the seen list.
- **Undo:** marking something seen, saving, removing or clearing the seen list shows a toast with Undo.
- **Change my answer:** after answering, take it back and get the same question again (or press Backspace).
- **Title pages:** a Trailer link (YouTube search) and Share (the phone's share sheet, or copies the link).
- **Library:** a length filter, 🎲 Surprise me (a random good, unseen title from the current filters), and filters that are remembered between visits. Coming back from a title returns you to the same spot in the grid.
- **Recent picks** from the host show on the home page.
- **Keys:** 1 to 4 answer, Space skips the typing, `/` searches the library, W jumps to where to watch, L saves, S and N on a pick mean seen it and not feeling it, Esc goes back.
- The host's text types silently: no typing sounds.

## Anime

- `scripts/build-anime.mjs` pulls Japanese animated series and films from TMDB into `data/anime.json` (the index) and `data/as/0..511.json` (details in 512 shards). Titles tagged ecchi or hentai are left out. Film ids are offset by 10,000,000 so they never collide with series ids.
- `anime-oracle.js` scores every title on traits such as comedy, romance, action, slice of life, sports, mecha, music, era, and length (episode count, or film), from its genres and TMDB keywords.
- `anime-questions.js` is Kiko's deck: two story questions, one tone, one commitment (era and length) and one taste question per game.
- Kiko is the same puppet engine as Lumen (`lumen.js`, `kind: 'fox'`): nine tails in place of the feather fan, ears that perk up, droop and twitch with the mood, tail wags when happy or petted, and outfit-specific idles (reading a book and gasping at a twist, slurping ramen, swinging a lantern).

## Deploying

It's a static site. `vercel.json` marks it as one (no build), and `.vercelignore` keeps `.env`, the TMDB cache, `data/d` and the build scripts out of the upload, about 525 files in all. Run `npx vercel --prod`. If npm fails with a certificate error (antivirus HTTPS scanning), run `$env:NODE_OPTIONS="--use-system-ca"` first.
- Films marked as seen are never suggested again. The seen list is kept in your browser.

Posters, logos and data come from TMDB, and streaming availability comes from JustWatch via TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.
