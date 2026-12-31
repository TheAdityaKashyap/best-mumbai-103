# BEST Mumbai – Route 103

[Play the live 3D bus simulator](https://TheAdityaKashyap.github.io/best-mumbai-103/)

Drive an AC electric BEST bus along the South Mumbai Route 103 corridor from R.C. Church, Colaba to Kamla Nehru Park, Malabar Hill. The game uses an embedded route and procedural Three.js assets, so it does not require any paid API or local asset server.

## Features

- Detailed electric bus with animated doors, wheels, indicators, headlights, dashboard, passenger cabin, and 8 cameras
- Heavy EV-style throttle, braking, gear, parking brake, suspension, steering, battery, regen, and low-battery behavior
- 14 Route 103 stops, passenger boarding/alighting, fares, HUD, minimap, stop duty loop, and final report
- Procedural South Mumbai roads, buildings, shoreline, seawall, Chowpatty, Malabar Hill greenery, traffic, signals, footpaths, shelters, and pedestrians
- Clear, cloudy, rain, fog, and day/night visual modes with procedural Web Audio sounds
- Low, Medium, High, and Ultra graphics presets

## Controls

| Control | Action |
| --- | --- |
| `W` / `S` | Throttle / brake |
| `A` / `D` | Steering |
| `R` / `N` / `G` | Reverse / neutral / drive |
| `Space` | Parking brake |
| `O` / `P` | Open / close doors |
| `Q` / `E` | Left / right indicators |
| `Z` | Hazards |
| `H` / `L` / `V` | Horn / headlights / wipers |
| `C` | Cycle 8 cameras |
| `M` | Focus minimap |
| `Esc` | Pause / resume |

## Local Development

Serve the repository root over HTTP:

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173`. A local server is required for ES modules and the import map.

## Architecture

```text
index.html                 Entry page and UI
.github/workflows/deploy.yml
src/
  core/                    Renderer and procedural Web Audio
  route/                   Embedded Route 103 spline and stop data
  world/                   Road, city, landmarks, weather lighting
  vehicle/                 BEST bus model and EV control
  traffic/                 AI vehicles and pedestrians
  ui/                      HUD, menu, minimap, and duty report
  utils/                   Projection and Canvas texture helpers
```

## Deployment

GitHub Pages deployment is automatic on pushes to `main` through `.github/workflows/deploy.yml`.
