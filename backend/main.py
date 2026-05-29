"""
CosmicView LED Advisor — FastAPI Backend
Handles image proxying, location analysis, and report generation.
"""
from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
import httpx
import io
import os

app = FastAPI(title="CosmicView LED Advisor API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:4173", "*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

NOMINATIM_HEADERS = {
    "User-Agent": "CosmicViewLEDAdvisor/1.0 (contact@cosmicview.in)",
    "Accept-Language": "en",
}


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "CosmicView LED Advisor"}


@app.get("/api/geocode")
async def geocode(q: str = Query(..., min_length=2)):
    """Geocode an address using Nominatim OSM"""
    async with httpx.AsyncClient(timeout=10) as client:
        url = f"https://nominatim.openstreetmap.org/search?q={q}&format=json&addressdetails=1&limit=5"
        resp = await client.get(url, headers=NOMINATIM_HEADERS)
        if resp.status_code != 200:
            raise HTTPException(502, "Geocoding service unavailable")
        return resp.json()


@app.get("/api/reverse-geocode")
async def reverse_geocode(lat: float, lon: float):
    """Reverse geocode coordinates to address + place details"""
    async with httpx.AsyncClient(timeout=10) as client:
        url = (
            f"https://nominatim.openstreetmap.org/reverse"
            f"?lat={lat}&lon={lon}&format=json&addressdetails=1&extratags=1&namedetails=1"
        )
        resp = await client.get(url, headers=NOMINATIM_HEADERS)
        if resp.status_code != 200:
            raise HTTPException(502, "Reverse geocoding failed")
        data = resp.json()

        # Infer location type
        tags = data.get("extratags", {})
        addr = data.get("address", {})
        loc_type = "roadside"
        traffic_kmh = 50

        highway = tags.get("highway") or addr.get("road_type", "")
        if highway in ("motorway", "trunk", "primary"):
            loc_type, traffic_kmh = "highway", 100
        elif highway in ("secondary", "tertiary"):
            loc_type, traffic_kmh = "arterial", 60
        elif addr.get("shop") or addr.get("amenity"):
            loc_type, traffic_kmh = "retail", 20
        elif addr.get("city") or addr.get("town"):
            loc_type, traffic_kmh = "urban", 40

        return {
            "name": data.get("name") or data.get("display_name", "").split(",")[0],
            "display_name": data.get("display_name"),
            "address": addr,
            "loc_type": loc_type,
            "traffic_kmh": traffic_kmh,
            "lat": lat,
            "lon": lon,
        }


@app.get("/api/satellite-image")
async def satellite_image(lat: float, lon: float, zoom: int = 18):
    """
    Proxy a satellite tile from Esri World Imagery.
    Returns raw PNG bytes so the browser can display it without CORS issues.
    """
    def lat_lon_to_tile(lat, lon, z):
        import math
        n = 2 ** z
        x = int((lon + 180) / 360 * n)
        lat_r = math.radians(lat)
        y = int((1 - math.log(math.tan(lat_r) + 1 / math.cos(lat_r)) / math.pi) / 2 * n)
        return x, y

    x, y = lat_lon_to_tile(lat, lon, zoom)
    tile_url = (
        f"https://server.arcgisonline.com/ArcGIS/rest/services/"
        f"World_Imagery/MapServer/tile/{zoom}/{y}/{x}"
    )
    async with httpx.AsyncClient(timeout=15) as client:
        resp = await client.get(tile_url)
        if resp.status_code != 200:
            raise HTTPException(502, "Satellite imagery unavailable")
        return StreamingResponse(
            io.BytesIO(resp.content),
            media_type=resp.headers.get("content-type", "image/png"),
        )


@app.get("/api/street-imagery-sources")
def street_imagery_sources(lat: float, lon: float):
    """Return available street-level image URLs for a coordinate"""
    sources = [
        {
            "name": "Mapillary Street View",
            "url": f"https://www.mapillary.com/app/?lat={lat}&lng={lon}&z=17",
            "type": "link",
        },
        {
            "name": "Google Street View (external)",
            "url": f"https://maps.google.com/maps?q=&layer=c&cbll={lat},{lon}",
            "type": "link",
        },
        {
            "name": "OpenStreetCam",
            "url": f"https://kartaview.org/map/@{lat},{lon},17z",
            "type": "link",
        },
    ]
    return {"lat": lat, "lon": lon, "sources": sources}
