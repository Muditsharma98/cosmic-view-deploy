import { useEffect, useRef } from 'react'
import { MapPin } from 'lucide-react'

// Dynamically use Leaflet to avoid SSR issues
export default function SatelliteMap({ lat, lon, locationName, onMapClick, markers = [] }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markerRef = useRef(null)

  useEffect(() => {
    if (!containerRef.current) return
    if (mapRef.current) return // already initialised

    // Leaflet is loaded via CDN in index.html
    const L = window.L
    if (!L) return

    const defaultLat = lat || 28.6139
    const defaultLon = lon || 77.2090

    const map = L.map(containerRef.current, {
      center: [defaultLat, defaultLon],
      zoom: lat ? 17 : 10,
      zoomControl: true,
      attributionControl: false,
    })

    // Satellite layer (Esri World Imagery)
    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 20, attribution: 'Esri' }
    ).addTo(map)

    // Labels overlay
    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 20, opacity: 0.7 }
    ).addTo(map)

    map.on('click', (e) => {
      if (onMapClick) onMapClick(e.latlng.lat, e.latlng.lng)
    })

    mapRef.current = map
    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const L = window.L
    const map = mapRef.current
    if (!L || !map || !lat || !lon) return

    map.flyTo([lat, lon], 17, { duration: 1.2 })

    if (markerRef.current) markerRef.current.remove()

    const icon = L.divIcon({
      html: `<div style="
        width:32px;height:32px;background:#4a5eff;border-radius:50% 50% 50% 0;
        transform:rotate(-45deg);border:3px solid white;
        box-shadow:0 4px 15px rgba(74,94,255,0.6);
      "></div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      className: '',
    })

    const marker = L.marker([lat, lon], { icon })
      .addTo(map)
      .bindPopup(`<div style="font-family:Inter,sans-serif;font-size:12px;color:#0f172a"><b>${locationName || 'Selected Site'}</b><br/>${lat.toFixed(5)}, ${lon.toFixed(5)}</div>`, { maxWidth: 220 })
      .openPopup()

    markerRef.current = marker
  }, [lat, lon, locationName])

  if (!lat && !lon) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-gray-500 gap-3 p-8">
        <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center">
          <MapPin size={28} className="text-gray-600" />
        </div>
        <p className="text-sm text-center">Search for a location to see the satellite view</p>
        <p className="text-xs text-gray-600 text-center">Click anywhere on the map after it loads to drop a pin</p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[400px] rounded-2xl"
      style={{ cursor: 'crosshair' }}
    />
  )
}
