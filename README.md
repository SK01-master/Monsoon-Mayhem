# Monsoon Mayhem

Fly Pixel across Mumbai's rooftops in seven missions. The game runs in a WebGL 2 browser using Three.js, JavaScript, Web Audio and Vite. It needs no backend or API keys.

## Run locally

Use Node.js 22 and npm. In the project folder, run these commands.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. To play on a phone, connect it to the same Wi-Fi, open the Network address from Vite and turn the phone sideways. Keep the computer awake and the server running. Only use this development server on a trusted network.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | Arrow keys | Right stick |
| Rise or descend | W or S | Left stick vertically |
| Turn | A or D | Left stick horizontally |
| Boost | Hold Shift | Hold Boost |
| Pick up or drop | Space | Pick Up or Drop |
| Pause | P or pause button | Pause button |
| Restart | R or reset button | Reset button |

Use the speaker button to mute or restore sound. A tap or keypress activates browser audio. Graphics in the main menu switches between High and Low and reloads the game. Low reduces rain, shadow range, reflection updates and resolution. Progress, stars, best scores and preferences are saved in the current browser for each site address. They do not sync between devices.

## Flight guide

Pick up cargo at the launch pad. Follow the arrow and altitude hints to a green zone. Let go of the controls and hover for two seconds. Each delivery earns 100 points, with bonuses for time and a gentle, damage-free approach. Hover just above a blue pad to charge. Three impacts or an empty battery end a flight.

1. **First Drops** — Deliver the books.
2. **Soggy Chai Run** — Take three flasks to three different rooftops in any order.
3. **Gale Force** — Make two ration runs. Return to the launch pad for the second box.
4. **Blackout at the Clinic** — Follow the lanterns and deliver medicine within three minutes.
5. **Granny’s Flying Laundry** — Fly the tiffin past the umbrella hook and loose clothes.
6. **Lightning Turbo** — Allow room for unexpected acceleration and sideways pushes from the speakers.
7. **The Final Mayhem** — Movement starts the race. Pass through all ten numbered rings in order before Bruno. Each ring earns ten points, with bonuses for speed and avoiding impacts.

## Check the build

```sh
node tests/flightStats.mjs
node tests/campaign.mjs
node tests/finale.mjs
npm run build
npx vite preview
```

Open the preview address in a browser. The static build is in `dist/`. Its relative asset paths support deployment in a subdirectory. Serve it over HTTP or HTTPS.

## Project files

- `src/data/` contains levels, dialogue, weather and flight settings.
- `src/models/` and `src/coast/` contain the scene and model code.
- `src/audio.js` synthesizes the soundtrack and effects. No recordings are required.
- `public/` contains the runtime assets and texture decoder. See [CREDITS.md](CREDITS.md) for sources and licences.

## GitHub Pages

The production site is in `docs/`. Select the `main` branch and `/docs` folder in Pages settings. After changes, run `npm run build`, copy the new build into `docs/` and retain the license files, credits and `.nojekyll`.
