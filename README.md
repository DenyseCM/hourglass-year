# Hourglass Year

By Denyse Allen of [Chronicle Makers](https://chroniclemakers.com). See it live at [hourglass.chroniclemakers.com](https://hourglass.chroniclemakers.com).

An hourglass for your iPhone Lock Screen. It holds one bead for every day of the year, and one bead falls each day. Today's bead is red.

<img src="docs/day-180.jpg" alt="An antique hourglass in front of an old map of the Philadelphia area. The ribbon below it reads Day 180, 185 left." width="300">

## Get it on your iPhone

You don't need any of this code. Open [hourglass.chroniclemakers.com](https://hourglass.chroniclemakers.com) on your phone, tap **Get it on your iPhone**, and follow the steps. It is free and takes about five minutes.

## How it works

- There is one finished wallpaper for each day: 365 for a normal year and 366 for a leap year.
- `/today.jpg?tz=America/New_York` returns the right picture for today in that time zone. A small Cloudflare Worker picks it. It doesn't log or store anything itself.
- A Shortcut on the iPhone fetches that picture every night and sets it as the Lock Screen.
- The web page draws the same hourglass live, so you can watch the bead fall.

| File | What it does |
| --- | --- |
| `public/hourglass.js` | Works out where every bead sits and how it falls |
| `public/art/art.js` | Draws the scene, the beads and the ribbon |
| `public/index.html` | The web page and the iPhone instructions |
| `src/worker.mjs` | Picks today's picture |
| `src/render.js` | Makes the wallpapers |
| `plate/frame.js` | Builds the background from the original painting |
| `plate/make.py` | An earlier step that cleaned up the painting. It is here for reference and needs extra tools that are not included. |

## Run your own copy

You need [Node.js](https://nodejs.org) 22 or newer and Google Chrome.

```sh
npm install
npm run render
npm run dev
```

`npm run render` makes all 731 wallpapers in `public/wall`. They take up about 400 MB, so they are not stored in this repository. The `/today.jpg` address needs them. To make only a few days while you experiment, give a year length and a range:

```sh
node src/render.js 365 1-5
```

To check your changes:

```sh
npm run check
npm test
```

`npm run check` tests the dates. `npm test` checks that no beads overlap on any day, and takes about 20 seconds.

## Put your copy online

1. Open `wrangler.jsonc`. Change `name` to your own name for it. Change the address in `routes` to a domain in your Cloudflare account, or delete the `routes` line to use a free `workers.dev` address.
2. Run `npm run render` if you haven't yet.
3. Run `npm run deploy`. Cloudflare will ask you to sign in.

## Remix it

Please do. Here are some places to start:

- Swap the beads for something else. Replace `bead-gold.png` and `bead-red.png` in `public/art`. Make it rain cats and dogs.
- Paint your own scene and replace `scene.jpg` and `shine.png`.
- Change the words on the ribbon in `public/art/art.js`.
- Count down to something other than the end of the year.

Give your version its own name, and change the title, the credit line and the links in `public/index.html` and `public/manifest.json`.

## What you may use

| What | License | In plain words |
| --- | --- | --- |
| The code | [MIT](LICENSE) | Use it for anything, including paid work. Keep the copyright notice. |
| The artwork, the icon and the wallpapers | [CC BY-NC 4.0](ARTWORK-LICENSE.txt) | Share it and change it, but not for commercial use. Give credit. |
| The IM Fell English fonts by Igino Marini | [SIL Open Font License](public/fonts/OFL.txt) | Use them freely under that license's terms. |
| The names "Hourglass Year" and "Chronicle Makers" | Not licensed | Use your own name for your remix. |

If you want to sell something, use the code with your own pictures.

## How to give credit

If you use the artwork, include this line with the link, and say if you changed it:

> Artwork by Denyse Allen, [Chronicle Makers](https://chroniclemakers.com), CC BY-NC 4.0.
