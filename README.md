# 🕹 OpenV

> **Tác giả:** Trần Võ Bá Vương ([@ViccVuongVicc](https://github.com/ViccVuongVicc))  
> **Repository:** [ViccVuongVicc/OpenV](https://github.com/ViccVuongVicc/OpenV)

Play motion-controlled games with your phone as the remote — no app, no
console, no extra hardware. A browser tab on your computer shows a Wii-style
menu. Scan the QR code, swing your phone, and a hand cursor sweeps across the
screen. Up to **four phones** can join the same screen.

<!-- demo video: drag openv_demo.mp4 into this line on github.com and it embeds -->

## Run it

```bash
npm install
npm start          # HTTPS on port 8443 (required for motion sensors)
```

`localhost` is the address of the game screen on the computer. It is normal
for the launcher and the Chrome window opened by OpenV to use
`https://localhost:8443/`; a phone must not open `localhost`, because that
would point back to the phone itself.

| Flag | Effect |
|------|--------|
| `PORT=3000 npm start` | Run on a different port |
| `HTTP=1 npm start` | HTTP only — mouse cursor, no phone sensors |
| `NO_OPEN=1 npm start` | Don't auto-open Chrome |
| `npm run dev` | Auto-reload server on file change |

1. On macOS the server auto-opens Chrome at **https://localhost:8443/** in a
   dedicated profile. Elsewhere, open that URL yourself.
2. Scan the QR code shown in the launcher with your phone **on the same Wi-Fi**.
    The QR code contains the computer's LAN address, such as
    `https://192.168.1.20:8443/controller`, not `localhost`. Accept the
    self-signed certificate warning once on the phone.
3. Tap **Enable motion sensors** and swing. No calibration needed: the pointer
   learns your phone's gyroscope conventions from the first second of motion.

For a phone that is not on the same Wi-Fi, install `cloudflared` and run:

```bash
npm run tunnel
```

Open the printed **public controller link** on the phone. The tunnel uses a
trusted HTTPS certificate, so no certificate warning is needed. The computer
screen still opens locally at `http://localhost:8443/`.

On the remote: **A** is the action button, **B** or **⌂** goes back to the
menu, **− / +** adjusts pointer speed, **1** re-centres the cursor. The mouse
drives the cursor whenever no phone is connected, so every game stays playable
on its own.

> [!WARNING]
> **HTTPS is not optional, and it's the #1 thing that breaks.** Browsers gate
> motion sensors behind a secure context, and Chrome enforces it *silently*:
> listeners attach, no error is thrown, and events never fire. That's why
> `npm start` serves HTTPS with a self-signed certificate. If the cursor won't
> move, check the phone is on the `https://` address before anything else.

## How it works

```mermaid
flowchart TD
   phone["📱 Phone<br/>a web page acting as the Wii remote<br/><code>public/controller.*</code>"]
    relay["🔀 Node relay<br/>forwards packets, tags players P1 to P4<br/><code>server.js</code>"]
   browser["🖥 Browser tab<br/>Wii menu + games + motion engine<br/><code>public/menu.js · games/ · core/</code>"]
    phone -- "motion 60/s + buttons" --> relay
    relay -- "same stream, slot-tagged" --> browser
    browser -. "rumble, per player" .-> phone
```

A real Wii needs an IR sensor bar to know where the remote points; OpenV
replaces it with pure software. The engine learns each phone's gyro axis
conventions from its own data at runtime, heals drift between swings, and
dead-reckons the cursor slightly ahead of the packet stream so it never feels
laggy.

## The games

All 9 games are live on the menu:

| | Game | Description |
|---|---|---|
| 🍉 | **Fruit Ninja** | Swing the phone like a sword. Slice fruit, dodge bombs. Up to 4 blades on one board. Multiplayer, criticals, combos. |
| 👾 | **Alien Attack** | Lay the phone flat: roll to fly, press A to fire. Endless saucer waves, three lives. |
| 🎯 | **Shooting Range** | 60 seconds of pop-up targets. Point and press A. Small targets pay 5× more. |
| 🎨 | **Sketch** | Point at the canvas, press A to draw. 10 colors, 3 brushes, an eraser. |
| ⚔️ | **Swordplay** | Duel a rival on the water. Your phone is the blade. |
| 🏓 | **Table Tennis** | Be where the ball is. Swing for pace. First to 11. |
| ⛳ | **Golf** | One par-4 hole. Swing the phone like a club. |
| 🏝 | **Island Flyover** | Bank, climb, dive. Thread all 20 rings over the island. |
| 🏎 | **Kart Time Trial** | Tilt to steer. Three laps, one clock, your own ghost. |

## Adding a game

Drop a folder into `games/` with an `index.html`. The server discovers it on
boot and the menu grows a channel automatically — no registry to edit.

```
games/your-game/
  index.html     loads socket.io + your game.js
  game.json      { title, tagline, emoji }   ← optional, for the channel card
  logic.js       your rules, free of rendering so they test headlessly
  game.js        your renderer
```

`core/channel.js` gives you a calibrated pointer, the player link, and the home
button in a few lines. See any existing game for the pattern. `game.json` also
accepts `order` (lower = appears first on menu) and `hidden` (true = skip menu,
still reachable at `/games/<slug>/`).

## Architecture

```
server.js         Socket.io relay + static file server. Auto-discovers games/.
public/           Launcher (index.html) + shared phone controller.
  controller.html   The phone remote UI (D-pad, A/B buttons, gyro stream)
  controller.js     Motion capture, calibration, Socket.io client
  menu.js           Wii-style 3D channel menu, QR pairing, splash screen
games/<slug>/     One folder per game.
core/             Shared engine — imported by games, not the server.
  channel.js        Pointer + player link for games
  pointer.js        Dead-reckoning cursor engine
  orientation.js    Gyro→screen-space transform
  calibration.js    Auto-learns device axis conventions at runtime
  filter.js         Low-pass + drift correction
  gesture.js        Swing / shake detection
  audio.js          Web Audio sound effects
  splash.js         Animated intro / transition overlay
scripts/
  gen-cert.js       Self-signed TLS cert generation
  tunnel.js         Optional cloudflared tunnel for remote play
```

## Name

Not affiliated with, endorsed by, or connected to Nintendo. "Wii" is Nintendo's
trademark; this project is an independent, open-source take on motion-controlled
games in a browser.

## License

[MIT](LICENSE)
