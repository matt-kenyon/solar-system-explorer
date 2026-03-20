# Solar System Explorer

A real-time 3D solar system visualization built with React Three Fiber. Explore all 8 planets plus Pluto with accurate orbital mechanics, axial tilts, and rotation phases.

![Solar System Explorer](https://img.shields.io/badge/React_Three_Fiber-black?style=flat&logo=three.js) ![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)

## Features

- **Accurate orbital mechanics** — JPL Keplerian elements for planet positions (valid 1800-2050)
- **Real-time mode** — See the solar system exactly as it is right now, with correct planet orientations using IAU W0 prime meridian offsets from J2000
- **Distance-adaptive visibility** — Inner planets scale up when zoomed out so they're always findable, with fade-in name labels
- **Custom sun shader** — Animated simplex turbulence surface with limb darkening and billboard corona rays
- **Time controls** — Real-time, 1 day/sec up to 10 years/sec, pause, and reset
- **Planet info panel** — Click any planet for facts, mass, gravity, and moon count
- **Ambient space music** — 20-minute ambient track with crossfade looping
- **Post-processing** — Bloom and vignette for cinematic feel
- **Saturn's rings**, atmospheric glow effects, and a 3D starfield background

## Quick Start

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`

## Controls

| Input | Action |
|-------|--------|
| `1`-`9` | Select planet (Mercury through Pluto) |
| `Space` | Play/Pause simulation |
| `O` | Toggle orbit lines |
| `R` | Reset to current date |
| `Esc` | Deselect planet |
| Scroll wheel | Zoom in/out |
| Click + drag | Orbit camera |
| Right-click + drag | Pan |

## Tech Stack

- **React Three Fiber** + **Three.js** — 3D rendering
- **@react-three/drei** — OrbitControls, Html labels
- **@react-three/postprocessing** — Bloom, Vignette
- **Zustand** — State management
- **Vite** — Build tooling
- **Web Audio API** — Music playback with gain control

## Project Structure

```
src/
├── components/
│   ├── SolarSystem.jsx    # Planet wrapper with distance-adaptive scaling
│   ├── Planet.jsx         # Textured sphere with rotation + axial tilt
│   ├── Sun.jsx            # Custom shader sun with animated corona
│   ├── CameraController.jsx  # Keyboard shortcuts + follow mode
│   ├── OrbitLine.jsx      # Keplerian orbit path rendering
│   ├── Atmosphere.jsx     # Planet glow effect
│   ├── SaturnRings.jsx    # Ring geometry
│   └── Starfield.jsx      # Background stars
├── ui/
│   ├── TimeControls.jsx   # Speed selector + date display
│   ├── InfoPanel.jsx      # Planet info sidebar
│   ├── Toolbar.jsx        # Planet quick-select + toggles
│   └── MusicToggle.jsx    # Ambient music on/off
├── utils/
│   ├── orbits.js          # JPL Keplerian elements + Kepler solver
│   ├── planetData.js      # Planet metadata (radius, tilt, rotation, facts)
│   └── scales.js          # Log-distance + radius scaling
└── store.js               # Zustand store (time, selection, camera)
```

## Orbital Accuracy

Planet positions use JPL's approximate Keplerian elements with century-rate corrections and outer-planet perturbation terms (Table 2b). Rotation phases use IAU prime meridian angles (W0) at J2000 epoch. Accurate enough that "Real" mode shows planets in their actual current positions and orientations.

## License

MIT
