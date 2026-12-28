# Circuit Training Timer v2.1

A browser-based workout timer for creating custom intervals, saving routines and tracking training sessions. No account or backend required.

Modernization of Jesus Rodriguez's 2023 Circuit-Training-Timer project. The original version remains available in Git history (commit ec9fe6b).

**[Try the live demo](https://circuit-interval-trainer-jesus.amberbookmark4096.chatgpt.site/)**

## Features
- Responsive custom interval builder with exercise colors, ordering, rounds and preparation
- Circuit, Tabata, EMOM (fixed work/rest split) and AMRAP (time cap) presets
- Pause, resume, reset and skip with a monotonic elapsed-time engine
- Audio cues using the Web Audio API
- Equipment templates for kettlebells, battle ropes, bodyweight and mixed circuits
- Named routines and completed-workout log in browser local storage
- Workout totals and active work time (excluding rest, prep, pause and skipped time)
- Validated JSON import/export for current or saved routines; duplicate import names are renamed
- Screen Wake Lock during active workouts where supported and fullscreen timer with in-page fallback
- Service worker caches application assets for offline use after first successful load
- Web app manifest; actual installability depends on browser support

## Run locally

Install Python 3 for the development server and a supported Node.js release (Node 24 LTS recommended) for running tests. No npm dependencies are required.

```sh
git clone https://github.com/chufurd/Circuit-Training-Timer.git
cd Circuit-Training-Timer
npm test
npm start
```

On Windows, if `python3` is not recognized, run `py -m http.server 8080` instead.
Open http://localhost:8080. Deploy the root files to an HTTPS static host or GitHub Pages for offline caching. Audio behavior and background timers depend on browser policies. All workout data is stored only on your device. The app has no backend and no external dependencies. No fitness guidance is implied by editable example workouts.

## Technical design

| File | Purpose |
| --- | --- |
| `index.html` / `style.css` | Responsive interface |
| `timer.js` | Timer engine and routine utilities |
| `app.js` | Browser UI, routines and workout history |
| `sw.js` / `manifest.webmanifest` | Offline cache and web app metadata |
| `test/timer.test.js` | Automated timer tests |

timer.js contains pure functions for generating phases and calculating positions from elapsed time. app.js controls the view and persistence. The timer does not decrement a counter per tick; it computes elapsed time from performance.now() to limit interval drift. Tests cover timing boundaries, validation, work time, routine import/export and history aggregation. The original workout history may contain planned rather than measured duration; new records track actual elapsed timer time. Screen-wake and native fullscreen availability depend on device/browser support. Browser and offline installation validation should be repeated on target devices.

## Development
Run the test suite and check the interface and offline installation on target browsers before submitting changes. Version 2.1 was developed with AI assistance.
