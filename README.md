# The Silver Tree of Karakorum

A browser-based 3D diorama of the silver drinking fountain in Möngke Khan’s palace. It brings William of Rubruck’s 1254 description to life, from the angel raising its trumpet to four gilded serpents pouring drinks into silver bowls.

**[Explore the interactive diorama](https://karakorum.hairhan.com/)**

[![Illustrated plate of the Silver Tree of Karakorum. A trumpet-bearing angel crowns a silver tree. Four gilded serpents pour into bowls beside silver lions on a tiled plinth.](docs/silver-tree.svg)](https://karakorum.hairhan.com/)

*The fountain as depicted in the project. Its proportions and ornament are interpretive.*

## Explore the scene

Drag or pinch to explore the miniature, or focus the scene and use the arrow keys and **+** / **−**. A 32-second sequence follows the trumpet, the four pours and the cup-bearer’s route to the Khan. Pause the scene to inspect the model. With reduced motion enabled, it starts paused.

**Listen to the poem** plays a Mongolian recitation. Its volume animates the columns of traditional Mongolian script behind the model. Open **Notes** to see which details come from historical sources and which are reconstructed.

## How it was built

- **Procedural modeling in Three.js.** The fountain, court figures, tiled floor and palace furnishings are assembled from meshes generated in JavaScript. Seeded randomness keeps details such as foliage and surface patterns consistent on reload. The scene uses an orthographic camera, toon shading and pixel textures to give the model the look of a tabletop miniature.
- **Time-based choreography.** One timeline drives the captions and the 3D action, from the angle of the trumpet to the height of the liquid in each bowl and the cup-bearer’s path up and down separate stairs.
- **Audio-reactive Canvas 2D.** A Web Audio analyser measures the recitation’s amplitude and uses it to modulate the speed, brightness and embers of the Mongolian-script background. Audio starts on request.
- **Static delivery.** Native ES modules and a vendored Three.js r160 keep the site runnable with a plain static file server. If WebGL cannot start, the page shows the illustrated fountain and keeps the notes and poem available.

## Run locally

From the repository root, start a static server and open [localhost:8000](http://localhost:8000) in a browser with import maps and WebGL support.

```bash
python3 -m http.server 8000
```

| File | Responsibility |
| --- | --- |
| [index.html](index.html) | Page, historical notes and sharing metadata |
| [src/main.js](src/main.js) | Startup, controls and graphics fallback |
| [src/diorama.js](src/diorama.js) | Procedural models, lighting, camera and scene animation |
| [src/timeline.js](src/timeline.js) | Playback timing and captions |
| [src/recitation.js](src/recitation.js) · [src/glyphs.js](src/glyphs.js) | Recitation player and audio-reactive script |
| [src/styles.css](src/styles.css) | Screen layout, controls and visual states |
| [docs/silver-tree.svg](docs/silver-tree.svg) | Original vector illustration used in the README and graphics fallback |

## Historical sources

- William of Rubruck describes the fountain’s layout, the trumpet signal, the four drinks and the two stairways. The diorama uses Rockhill’s 1900 translation and the Jackson readings included alongside it. [Rubruck’s account, University of Washington](https://depts.washington.edu/silkroad/texts/rubruck.html#palace)
- The tiled floor and column bases take cues from the excavated Great Hall of Karakorum, a Buddhist temple of the period. [German Archaeological Institute](https://www.dainst.org/en/research/projects/noslug/4924) · [Excavation notes and photographs](https://www.dainst.blog/?p=7599)
- The fountain’s dimensions, ornament and arrangement of figures are interpretive. The four seated lions represent the milk-spouting lions in Rubruck’s account. The scene animates the four drinks from the serpents.

## Credits and license

- The project code is [MIT-licensed](LICENSE). Three.js r160 includes its own [MIT license](vendor/three/LICENSE).
- The background presents Dashdorjiin Natsagdorj’s *Түүхийн шүлэг* (*Historical Poem*) in traditional Mongolian script, using the bundled [Menksoft Baganatig font](fonts/zg.ttf). The transcription has yet to be checked by a native reader. [Sükhbaatar Public Library poetry collection](https://online.flipbuilder.com/dpwc/sdid/files/basic-html/page109.html)
- The poem recitation is credited to the [original livestream](https://www.youtube.com/live/8AuyekGnW7E).
