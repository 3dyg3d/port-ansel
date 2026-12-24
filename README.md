# Port Ansel

An original open-world city game that runs in the browser, on a computer, a phone or a VR headset. Streets curve, hills rise, and you can walk, drive, step inside shops, work through twenty-five story jobs with choices and three endings and try to lose the police.

![Port Ansel](preview.jpg)

## Play

Play it at **https://3dyg3d.github.io/port-ansel/**.

The whole game is one file, `index.html`. Put it on any https web address and open it. The first load needs an internet connection, because the 3D and physics libraries come from a public CDN.

Headset VR only works from an https address. Open that address in the headset's own browser and choose **Headset VR**.

| Computer | |
| --- | --- |
| WASD, Shift, Space | move or drive, run or nitrous, jump or handbrake |
| Mouse | look (click first) |
| E | cars, counters, pick up |
| Click, right click | hit, swing, fire or throw; aim |
| Q or 1 2 3 | swap weapon |
| C, H, R | change view, horn, radio |
| T, Y | time of day, weather |
| Z | slow time for a moment |

| Headset | |
| --- | --- |
| Left stick, right stick | walk, turn (your real steps count too) |
| Grip | grab things, the steering wheel, or a weapon at your hip |
| Triggers | right: fire, use, or gas; left: brake |
| A, B | get in or out; jump or horn |

The headset mode has been checked in a simulated Quest 3, not yet on a real one.

## The street

Police chase what they can see. When they lose you they search the last place you were seen, and they look for your clothes and your car, so change either. Crimes need a witness, who has to finish a phone call. Cars burn fuel, wear out and lose tyres. Pumps are green on the map, and the garage resprays, repairs and fits nitrous.

## Speed

The game watches how fast your computer draws and turns down the expensive extras until it runs smoothly. If the menu says the browser is drawing without your graphics card, turn on graphics acceleration in the browser's settings. **Detail** in the menu sets the level by hand.

**Detail: ultra** is for computers with a strong graphics card. It downloads about 15 MB of photographed materials from `ultra/` and adds bounced light, sharper shadows and finer cars. It is never chosen automatically, and phones and headsets don't offer it.

## Build

`src/` holds the parts and `build.sh` joins them and embeds the people from `assets/`. It needs bash, Node and Python 3.

```
npm install
npm run build
```

The checks in `tests/` run the game in headless Chrome (expected at `/usr/bin/google-chrome`). Build first, then for example `node tests/jobs.mjs` plays every job, and `node tests/quest.mjs` tries the hands, wheel and room-scale walking.

The city is simulated on a flat square plan. `src/b1_warp.js` bends what is drawn, so the hills and curves can be reshaped there without touching traffic or collisions.

`people/` is the pipeline that made `assets/people.bin`. Rebuilding it needs MakeHuman's data and the CMU motion files, which are not included. `sounds/build.py` cuts `assets/sounds.bin` from the recordings credited below.

## Credits

People are built from [MakeHuman](http://www.makehumancommunity.org/) (CC0). Movement comes from the [CMU motion capture database](http://mocap.cs.cmu.edu/). Rendering by [three.js](https://threejs.org/), physics by [Rapier](https://rapier.rs/).

The Ultra materials are photographs from [Poly Haven](https://polyhaven.com/) (CC0), and the Ultra skins are MakeHuman's (CC0). The strands of hair on High and Ultra are MakeHuman hairstyles (CC0), some by Margaret Toigo, culturalibre and RehmanPolanski. `people/ultra.py` and `people/hair.py` pack them.

Sound effects are edited from [Oculus Audio Pack 01](https://developers.meta.com/vr/downloads/package/oculus-audio-pack-1/) by Oculus VR, LLC, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Other recordings come from [OpenGameArt](https://opengameart.org/) (CC0). Radio music is by HoliznaCC0 (CC0).
