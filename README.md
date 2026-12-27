# Circuit Training Timer v2
Modernization of Jesus Rodriguez's 2023 Circuit-Training-Timer project. The original version remains available in Git history (commit ec9fe6b).

## Features
- Responsive custom interval builder with exercise colors, ordering, rounds and preparation
- Circuit, Tabata, EMOM (fixed work/rest split) and AMRAP (time cap) presets
- Pause, resume, reset and skip with a monotonic elapsed-time engine
- Audio cues using the Web Audio API
- Named routines and completed-workout log in browser local storage
- Service worker caches application assets for offline use after first successful load
- Web app manifest; actual installability depends on browser support

## Run
Use Node.js 18+ for tests and Python 3 for the development server:
```sh
npm test
npm start
```
Open http://localhost:8080. Deploy the root files to an HTTPS static host or GitHub Pages for offline caching. Audio behavior and background timers depend on browser policies. All workout data is stored only on your device. The app has no backend and no external dependencies. No fitness guidance is implied by editable example workouts.

## Technical design
timer.js contains pure functions for generating phases and calculating positions from elapsed time. app.js controls the view and persistence. The timer does not decrement a counter per tick; it computes elapsed time from performance.now() to limit interval drift. Tests cover the timer logic, including exact boundaries, invalid inputs and final-rest handling. Browser UI and offline installation have not been automatically tested.

## GitHub
Review the proposed changes, run the tests, and check the interface and offline installation on your target browser before merging.
