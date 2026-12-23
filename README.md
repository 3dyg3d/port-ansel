# Port Ansel

An original open-world city game that runs in the browser, on a computer, a phone or a VR headset. Walk, drive, step inside shops, take on eleven story jobs and try to lose the police.

![Port Ansel](preview.jpg)

## Play

Play it at **https://3dyg3d.github.io/port-ansel/**.

The whole game is one file, `index.html`. Put it on any https web address and open it. The first load needs an internet connection, because the 3D and physics libraries come from a public CDN.

Headset VR only works from an https address. Open that address in the headset's own browser and choose **Headset VR**.

| Computer | |
| --- | --- |
| WASD, Shift, Space | move or drive, run, jump or handbrake |
| Mouse | look (click first) |
| E | cars, counters, pick up |
| Click, right click | hit, swing, fire or throw; aim |
| Q or 1 2 3 | swap weapon |
| C, H, R | change view, horn, radio |
| T, Y | time of day, weather |

| Headset | |
| --- | --- |
| Left stick, right stick | walk, turn (your real steps count too) |
| Grip | grab things, the steering wheel, or a weapon at your hip |
| Triggers | right: fire, use, or gas; left: brake |
| A, B | get in or out; jump or horn |

The headset mode has been checked in a simulated Quest 3, not yet on a real one.

## Build

`src/` holds the parts and `build.sh` joins them and embeds the people from `assets/`. It needs bash, Node and Python 3.

```
npm install
npm run build
```

The checks in `tests/` run the game in headless Chrome (expected at `/usr/bin/google-chrome`). Build first, then for example `node tests/jobs.mjs` plays every job, and `node tests/quest.mjs` tries the hands, wheel and room-scale walking.

`people/` is the pipeline that made `assets/people.bin`. Rebuilding it needs MakeHuman's data and the CMU motion files, which are not included.

## Credits

People are built from [MakeHuman](http://www.makehumancommunity.org/) (CC0). Walking and running come from the [CMU motion capture database](http://mocap.cs.cmu.edu/). Rendering by [three.js](https://threejs.org/), physics by [Rapier](https://rapier.rs/).
