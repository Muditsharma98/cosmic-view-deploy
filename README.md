# CosmicView LED Advisor — Billboard Intelligence Platform

Automatically capture outdoor location data, calculate optimal LED billboard specifications, and generate professional client proposals.

## Features
- Address search with OSM/Nominatim geocoding
- Satellite imagery via Esri World Imagery (free, no API key)
- LED calculation engine: pixel pitch, screen size, viewing angles, brightness, resolution
- Top-down viewing zone SVG diagram
- 4-page PDF client proposal generator
- Impact score per site

## Quick Start

```bash
# Install all dependencies
npm run setup

# Start frontend (port 5173)
npm run dev:frontend

# Start backend API (port 8000) — optional, frontend works standalone
npm run dev:backend
```

Then open http://localhost:5173

## Tech Stack
- **Frontend**: React 18 + Vite + Tailwind CSS + Leaflet.js
- **PDF**: jsPDF
- **Maps**: Leaflet + Esri World Imagery (satellite) + OpenStreetMap
- **Backend**: FastAPI + Python 3.11 (optional, for image proxying)
- **Geocoding**: OpenStreetMap Nominatim (free, no API key needed)
