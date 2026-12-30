# Hammerstone Curling

![make.fun](https://make.fun/badge/best-curling-game-20261228-2125.svg) ![rank](https://make.fun/badge/best-curling-game-20261228-2125/a5044673838-gif/curling-game/rank.svg) ![reward](https://make.fun/badge/best-curling-game-20261228-2125/a5044673838-gif/curling-game/reward.svg)

Entry for the make.fun bounty [Make the best curling game](https://make.fun/bounty/best-curling-game-20261228-2125).

A top-down curling match on a full sheet — hack, hog lines, tee line, back line and a four-ring house. You skip **Crimson** against the **Azure** AI over 4 ends (adjustable), 6 stones per team per end, with the hammer passing to the team that did not score (blank ends keep the hammer).

## How to play

- **Aim** with the mouse (or ←/→). The dotted preview shows the simulated rest point; press **T** to toggle it.
- **Power** with the mouse wheel or ↑/↓, or hold the mouse button to charge and release to throw.
- **Curl** with **A** / **D** — rotation bends the stone late, as it slows, just like real ice.
- **Deliver** with Enter or the DELIVER button.
- **Sweep** by holding Space (or the mouse) while your stone slides: sweeping polishes the ice (watch the brush trail), so the stone runs farther and straighter. The sweep meter limits how long you can go hard.
- Guards, draws, freezes and takeouts all emerge from the physics: elastic stone-on-stone collisions, hog-line and out-of-bounds removal, and closest-stone scoring.
- The Azure AI skip reads the house and calls draws, guards, freezes and takeouts, planning each shot with the same physics simulation you see. Three difficulties: Club, Bonspiel, Olympic (keys 1/2/3 on the menu; **E** changes the number of ends).

Keys: **P** pause, **M** mute, **R** restart. Sound (stone rumble, granite clicks, brush swish, score chime) is synthesized with WebAudio — no assets, no network requests, everything runs offline from `game/index.html`.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
node main.ts           # hand-in program: copies game/ + screenshots/ to /output and writes dossier.json
```

Screenshot scenes are staged deterministically with `?shot=cover|delivery|house|score&seed=1` (see `shots.json`): a crowded mid-end house, a swept delivery with both sweepers down, a contested four-foot, and the end-scoring scoreboard.
