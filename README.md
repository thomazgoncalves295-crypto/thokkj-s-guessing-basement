# thokkj's guessing basement

A street-photo guessing game for playing with friends. You get dropped somewhere
in the world, look around, and place your guess on the map. The closer you are,
the more points you get (up to 5,000 per round).

- **Solo**, or **rooms** with a 5-letter code / invite link
- **Modes:** Anywhere, Cities, Rural
- **Regions:** whole world, a continent, or Brazil
- **Options:** 3/5/10 rounds, round timer, no-moving
- Live scoreboard per room, and personal bests for solo games

Everything is free to run:

- Street photos come from [Mapillary](https://www.mapillary.com/): free, crowd-sourced, needs only a
  free access token. 360° panoramas are used when available, otherwise normal photos.
- The guess map uses OpenStreetMap tiles.
- Answer place names come from BigDataCloud's free reverse geocoder.
- Multiplayer is peer-to-peer (WebRTC via [Trystero](https://github.com/dmotz/trystero)): the
  host's browser runs the game, so **the host must keep their tab open**.

It's a fully static site, so GitHub Pages hosts it.

## Mapillary token

1. Sign in at [mapillary.com](https://www.mapillary.com/) (free account).
2. Go to the [developer dashboard](https://www.mapillary.com/dashboard/developers) and
   **register an application** (any name; it only needs *read* access).
3. Copy its **Client Token** (starts with `MLY|`).

The client token is meant to be used in web pages, so it's fine that it ends up
in the site's JavaScript.

## Running locally

```sh
npm install
cp .env.example .env   # then put your token in .env
npm run dev
```

Without a token the game runs in **demo mode**: everything works except the
street photos. You can also paste a token on the home page (it's saved only in
that browser).

## Deploying to GitHub Pages

1. Put your client token in `.env.production` (it's committed: client tokens
   are public by design, so no GitHub secret is needed).
2. *Settings → Pages → Build and deployment → Source*: **GitHub Actions**.
3. Push to `main` (or run the workflow from the *Actions* tab). The site appears
   at `https://YOUR-USERNAME.github.io/REPO-NAME/`.

## How it works

| Piece | File |
| --- | --- |
| Game rules, timer, scoring (runs on the host) | `src/game/engine.ts` |
| Picking spots per mode/region | `src/game/locations.ts`, `src/game/places.ts` |
| Mapillary photo search and place names | `src/game/imagery.ts` |
| Photo viewer | `src/components/StreetView.tsx` |
| Scoring curve | `src/game/geo.ts` |
| Rooms over WebRTC | `src/net/session.ts` |
| Screens | `src/screens/` |

Scores fall off exponentially with distance, scaled to the region: on the
world map you need to be within ~1,400 km to get half the points, in Brazil
within ~350 km.

If a friend can't connect to a room, they're probably behind a strict network
(some mobile carriers and corporate Wi-Fi). Adding a TURN server via
`turnConfig` in `src/net/session.ts` fixes that.
