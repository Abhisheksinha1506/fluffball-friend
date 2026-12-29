# Fluffball Friend

![Concept art: A fluffy wide-eyed creature pounces at a dot of light in a cosy living room seen through a handheld.](docs/concept-art.svg)

A fluffy virtual pet that watches your pointer, pounces, plays and becomes your best friend.

> Inspired by an older game. It is not affiliated with or endorsed by that game's creators or rights holders.

**Play it:** https://fluffball-friend.vercel.app

![fluffball-friend Architecture](docs/architecture.svg)

<details>
<summary>Technical Architecture &amp; Audit Flowchart (Mermaid)</summary>

```mermaid
flowchart TB
    subgraph Entry["1. Entry & Interface (JavaScript/HTML)"]
        UI["render.js, fx.js"]
    end
    subgraph Core["2. Audited Code Modules"]
        Logic["begin, layer, paintRoom, mem"]
    end
    subgraph Data["3. State, Assets & Integrations"]
        Store["React"]
        Audit["[AUDIT] No CI/CD workflow (.github/workflows)"]
    end
    UI -->|"Invokes / Events"| Logic
    Logic -->|"Reads / Writes"| Store
    Logic -.->|"Audit Finding"| Audit
```

</details>

## Features

- **Living pet** — a big-eyed creature with idle breathing,
  blinking, hovering ear tufts, blush, and state-driven mouths.
- **Pointer tracking** — the pet's eyes always follow your
  pointer, recreating the clip's "laser pointer with a
  kitten" effect.
- **Tap reactions** — click the floor near the pet and it comes
  over for a happy bounce; click the pet and it hops away; click
  high in the air and it pounces.
- **Affection loop** — hold still and stroke the pet gently until
  it rolls onto its back, then tap its tummy for a tickle.
- **Wary pet** — fast swipes across the pet make it dart away,
  just like the clip's grab reaction.
- **Calm-down gating** — affectionate behaviors only unlock
  after the pet settles, matching the narrated sequence.
- **Bond meter** — good interactions raise BOND from 0 to 100;
  maxing it earns the BEST FRIENDS ending.

## How to Play / Controls

- **Move the mouse** — the pet watches your pointer
- **Click the floor near the pet** — it approaches and bounces
- **Click the pet** — it evades
- **Click high in the air** — it pounces
- **Press and hold on the pet, moving slowly** — stroke it until
  it shows its belly
- **Click the belly** — tickle
- **Swipe fast across the pet** — it darts away
- **ENTER** — start or restart

## Getting Started

Open `game/index.html` in a modern browser — no build step, no
dependencies. The pet simulation is DOM-free:
`node game/tests/smoke.js` drives taps, strokes, grabs, and the
bond meter headlessly.

## Game Content

The room is a furnished play space — window with daylight, couch, lamp, plant, and rug — matching the clip's "open play area". The pet cycles through idle, tracking, approach, bounce, evade, pounce, calm, stroke, belly, tickle, and dart states.

## Project Structure

```
game/
  index.html        — canvas shell
  js/data.js        — room/pet spec, states, timing, bond
  js/sim.js         — pet state machine, pointer tracking, bond
  js/render.js      — room + pet renderer, HUD
  js/game.js        — mouse input, tap/drag detection
  tests/smoke.js    — 11-check headless suite
docs/               — build plan, known issues, playtest notes
wiki/               — design documentation pages
```

## Roadmap / Known Issues

Implementation detail: tap versus drag is disambiguated by travel
distance and duration — a release within 300 ms and 12 pixels
counts as a tap, while slow sustained contact counts as stroking.
That single rule reproduces most of the clip's distinct reactions
without needing explicit modes.

Known gaps: pitched features — voice commands, camera expression reading, drawn toys, clothing, gifting, breeding, and social features — were never demonstrated and are not implemented. The bond meter and BEST FRIENDS ending are inventions; the real game has no win state. Future work could add pet variants, needs meters, drawn toys that spring to life, and multiple pets sharing the room.

## Credits

- Code, art and text in this repository: the project author, with AI assistance.

## License

MIT, see [LICENSE](LICENSE). It covers this project's own code, art and text.
