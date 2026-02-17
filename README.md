# Indoor Wayfinding POC (Healthcare)

A runnable indoor wayfinding proof-of-concept designed for hospital navigation kiosks.

## Features
- Kiosk-like split layout (navigation controls + map canvas)
- Start/destination selector for common hospital points of interest
- Fast shortest-path routing between POIs
- Turn-by-turn directional instructions
- Visual route overlay on a floorplan-style indoor map

## Run locally
From this folder:

```bash
python3 -m http.server 4173
```

Then open:

- http://localhost:4173

## Notes
- The external reference site/map provided is not directly reachable in this execution environment, so this POC reproduces the same kiosk interaction style and healthcare wayfinding flow with a self-contained floorplan.
