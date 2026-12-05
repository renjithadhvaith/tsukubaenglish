# Truck Town scenery (Dec 5 2026)

Clay-toy scenery for the moving-truck games in 🧩 Truck Play (🛣️ Catch the Truck, 🚦 Stop & Go, 🕳️ Tunnel Guess),
made on Colab Pro (L4) with SDXL 1.0 + IS-Net cut-outs by
[`scripts/colab/Truck_Town_Studio.ipynb`](../../../../scripts/colab/Truck_Town_Studio.ipynb) (cut-out step:
`scripts/colab/truck_town_cut.py`). Picks: road 2, tunnel 0, house 0.

- `road.webp` — 1536×640 backdrop (the drawn road strip is laid over its bottom in the app)
- `tunnel.webp` — hill with a tunnel door, see-through background
- `house.webp` — the garage house the Stop & Go truck drives home to, see-through background

`MovingTruckGames.tsx` draws a simple road, tunnel and house itself when these files are missing.
