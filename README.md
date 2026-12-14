# thokkj's guessing basement

A Street View guessing game for playing with friends. You get dropped somewhere
in the world, look around, and place your guess on the map. The closer you are,
the more points you get (up to 5,000 per round).

- **Solo**, or **rooms** with a 5-letter code / invite link
- **Modes:** Anywhere, Cities, Rural
- **Regions:** whole world, a continent, or Brazil
- **Options:** 3/5/10 rounds, round timer, no-moving
- Live scoreboard per room, and personal bests for solo games

It's a fully static site, so GitHub Pages can host it. Multiplayer is
peer-to-peer (WebRTC via [Trystero](https://github.com/dmotz/trystero)): the
host's browser runs the game, so **the host must keep their tab open**.

## Running locally

```sh
npm install
cp .env.example .env   # then put your key in .env
npm run dev
```

Without a key the game runs in **demo mode**: everything works except the
Street View picture. You can also paste a key on the home page (it's saved only
in that browser).

## Google Maps key

1. In [Google Cloud Console](https://console.cloud.google.com/), create a
   project and turn on billing (there's a monthly free allowance).
2. Enable the **Maps JavaScript API**.
3. Create an API key under *APIs & Services → Credentials*, then **restrict it**:
   - *Application restrictions → Websites*: add
     `https://YOUR-USERNAME.github.io/*` and `http://localhost:5173/*`
   - *API restrictions*: Maps JavaScript API only
4. Set a **budget alert** under *Billing → Budgets & alerts*, and optionally a
   daily quota on the API, so a mistake can't run up a bill.

The key ends up in the site's JavaScript (every Maps website works this way),
so the website restriction in step 3 is what stops others from using it.

Only Street View comes from Google. The guess map uses free
OpenStreetMap tiles, which keeps the Google bill down.

## Deploying to GitHub Pages

1. Push this repo to GitHub (branch `main`).
2. *Settings → Secrets and variables → Actions → New repository secret*:
   name `VITE_GMAPS_KEY`, value your key.
3. *Settings → Pages → Build and deployment → Source*: **GitHub Actions**.
4. Push again (or run the workflow from the *Actions* tab). The site appears
   at `https://YOUR-USERNAME.github.io/REPO-NAME/`.

## How it works

| Piece | File |
| --- | --- |
| Game rules, timer, scoring (runs on the host) | `src/game/engine.ts` |
| Finding Street View spots per mode/region | `src/game/locations.ts`, `src/game/places.ts` |
| Scoring curve | `src/game/geo.ts` |
| Rooms over WebRTC | `src/net/session.ts` |
| Screens | `src/screens/` |

Scores fall off exponentially with distance, scaled to the region: on the
world map you need to be within ~1,400 km to get half the points, in Brazil
within ~350 km.

If a friend can't connect to a room, they're probably behind a strict network
(some mobile carriers and corporate Wi-Fi). Adding a TURN server via
`turnConfig` in `src/net/session.ts` fixes that.
