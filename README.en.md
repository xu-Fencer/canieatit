[![Can I Eat It?](docs/media/banner.png)](https://hhh.cloudcold.top/canieatit/)

# Everyone knows what you are. Except you.

**A face-to-face guessing game for 2–4 players.** One phone each, one shared table. The game UI is in Simplified Chinese. Ask your questions in any language.

[Play in your browser](https://hhh.cloudcold.top/canieatit/) · [60-second trailer and subtitles](https://github.com/xu-Fencer/canieatit/releases/latest) · [All 280 cards](docs/media/deck.svg) · [Self-host](docs/self-hosting.md#english) · [中文](README.md)

> “Am I edible?” Yes.<br>
> “Can I move?” Yes.<br>
> “Do I have eight legs?”<br>
> Someone across the table starts counting.

[![Can I Eat It? Trailer highlights](docs/media/teaser.gif)](https://github.com/xu-Fencer/canieatit/releases/latest)

## First round

Play on the [original site](https://hhh.cloudcold.top/canieatit/) or the [Cloudflare site](https://canieatit.cloudcold.top/). Each has its own rooms, identities and history. Share the invite link so everyone joins the same site.

1. **Take a seat.** Tap 创建房间 to create a room. Share the invite link, or have your friends tap 加入房间 and enter the four-digit code. Sit clockwise. No accounts.
2. **Ask out loud.** Everyone gets the same 24 candidates. You can see your friends’ secret cards, but your own is a question mark. Ask questions the table can answer with yes or no.
3. **Narrow it down.** Tap a card to rule it out. Tap again to restore it. Only your device sees those choices.
4. **Make the call.** Tap 我要猜！ and choose a card. First correct guess wins. A miss costs one of three hearts and starts a 15-second cooldown. If everyone runs out, it’s a draw.

![Landscape gameplay showing 24 candidates, clockwise seats and hearts](docs/media/table.png)

**Free play** lets anyone guess. **Turn mode** gives the highlighted player one guess per turn. Two players tapping the same direction advance or rewind. A three-second guard prevents accidental skips. The host can switch modes from the ⋯ menu without dealing a new hand.

Eight themed packs range from fresh produce to ocean life. Pick one or mix several. All selected cards go into one shuffle, so no two themes are guaranteed the same number of slots.

<details>
<summary>Portrait layout and pack picker</summary>

<p align="center"><img src="docs/media/phone.png" width="28%" alt="Portrait mode"><img src="docs/media/packs.png" width="70%" alt="Pack picker"></p>

</details>

## Run locally

Use Node.js 24 (minimum 22.13). No build step. The only runtime package is `ws`.

```sh
git clone https://github.com/xu-Fencer/canieatit.git
cd canieatit
npm ci
npm start
```

Open [localhost](http://127.0.0.1:3987/) in a regular window and a private window. Tabs sharing browser storage also share an identity. To connect phones, follow the [HTTPS and WebSocket setup](docs/self-hosting.md#english).

- [Shared game logic](game.mjs) masks each player's own answer before sending state. Both deployments reserve disconnected seats for three minutes. Restarting the [Node server](server.mjs) ends in-progress games.
- [Deploy on Cloudflare Workers](workers/README.md#english) to use a custom domain without running a server. A SQLite-backed Durable Object restores rooms when it wakes.
- [The client](public/app.js) stores a random ID and local eliminations. Clearing site data breaks the association with past results.
- SQLite keeps profiles and completed games. At 100 identities, new arrivals replace the least recently seen inactive identity.
- Run `npm test` for core tests. Then run `npx playwright install chromium`, `npm run test:layout` and `npm run test:ui` for ten viewport sizes and two-, three- and four-seat games.

## Make a card

Start with the [gallery](docs/media/deck.svg) and [contribution notes](CONTRIBUTING.md#english). Each doodle is made of SVG paths. Stable card IDs keep old results readable.

Typography uses [ZCOOL KuaiLe](public/OFL.txt) and [Noto Sans SC](public/Noto-OFL.txt). The trailer uses AI-generated voices from the Nova and Onyx banks bundled with [animalese-js](https://github.com/moeru-ai/animalese-js), music by Bryan Teoh and sound effects by Kenney. See [credits](docs/credits.md) for details. Third-party licenses cover their respective materials. No separate open license is granted for the original code, artwork or animation.
