/**
 * Location & Image Service
 * Uses free OSM/Nominatim for geocoding + tile servers for imagery
 */

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org'

export async function geocodeAddress(address) {
  const url = `${NOMINATIM_BASE}/search?q=${encodeURIComponent(address)}&format=json&addressdetails=1&limit=5`
  const res = await fetch(url, {
    headers: { 'Accept-Language': 'en', 'User-Agent': 'CosmicViewLEDAdvisor/1.0' }
  })
  if (!res.ok) throw new Error('Geocoding failed')
  const data = await res.json()
  return data.map(r => ({
    lat: parseFloat(r.lat),
    lon: parseFloat(r.lon),
    displayName: r.display_name,
    type: r.type,
    importance: r.importance,
    address: r.address,
  }))
}

export async function reverseGeocode(lat, lon) {
  const url = `${NOMINATIM_BASE}/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`
  const res = await fetch(url, {
    headers: { 'Accept-Language': 'en', 'User-Agent': 'CosmicViewLEDAdvisor/1.0' }
  })
  if (!res.ok) throw new Error('Reverse geocoding failed')
  return res.json()
}

/**
 * Build satellite tile URL using Esri World Imagery (free, no key needed)
 */
export function getSatelliteImageUrl(lat, lon, zoom = 18) {
  const { x, y } = latLonToTile(lat, lon, zoom)
  return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${y}/${x}`
}

/**
 * Build OpenStreetMap tile URL
 */
export function getStreetMapUrl(lat, lon, zoom = 17) {
  const { x, y } = latLonToTile(lat, lon, zoom)
  return `https://tile.openstreetmap.org/${zoom}/${x}/${y}.png`
}

/**
 * Get Google Street View image URL (requires API key; falls back gracefully)
 */
export function getStreetViewUrl(lat, lon, apiKey = '') {
  if (!apiKey) return null
  const base = 'https://maps.googleapis.com/maps/api/streetview'
  return `${base}?size=800x500&location=${lat},${lon}&heading=0&pitch=0&fov=90&key=${apiKey}`
}

/**
 * Get static map image from multiple sources
 */
export function getStaticMapUrls(lat, lon) {
  const zoom = 17
  return {
    satellite: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=${lon - 0.002},${lat - 0.001},${lon + 0.002},${lat + 0.001}&bboxSR=4326&size=800,500&imageSR=4326&format=png&f=image`,
    openstreet: `https://staticmap.openstreetmap.de/staticmap.php?center=${lat},${lon}&zoom=${zoom}&size=800x500&markers=${lat},${lon},red`,
  }
}

/**
 * Fetch place details from OSM Nominatim
 */
export async function getPlaceDetails(lat, lon) {
  const url = `${NOMINATIM_BASE}/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1&extratags=1&namedetails=1`
  const res = await fetch(url, {
    headers: { 'Accept-Language': 'en', 'User-Agent': 'CosmicViewLEDAdvisor/1.0' }
  })
  if (!res.ok) return null
  const data = await res.json()

  // Infer location type from OSM tags
  const tags = data.extratags || {}
  const addrType = data.address || {}

  let locationType = 'roadside'
  let estimatedTrafficKmh = 50

  if (tags.highway) {
    const hw = tags.highway
    if (['motorway', 'trunk', 'primary'].includes(hw)) {
      locationType = 'highway'
      estimatedTrafficKmh = 100
    } else if (['secondary', 'tertiary'].includes(hw)) {
      locationType = 'arterial'
      estimatedTrafficKmh = 60
    } else {
      locationType = 'local'
      estimatedTrafficKmh = 30
    }
  } else if (addrType.shop || addrType.amenity) {
    locationType = 'retail'
    estimatedTrafficKmh = 20
  } else if (addrType.city || addrType.town) {
    locationType = 'urban'
    estimatedTrafficKmh = 40
  }

  return {
    name: data.name || data.display_name?.split(',')[0] || 'Location',
    displayName: data.display_name,
    address: addrType,
    locationType,
    estimatedTrafficKmh,
    osmId: data.osm_id,
    osmType: data.osm_type,
    extratags: tags,
  }
}

/**
 * Tile coordinate helpers
 */
function latLonToTile(lat, lon, zoom) {
  const n = Math.pow(2, zoom)
  const x = Math.floor((lon + 180) / 360 * n)
  const latRad = lat * Math.PI / 180
  const y = Math.floor((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2 * n)
  return { x, y }
}

/**
 * Calculate straight-line distance between two coordinates (metres)
 */
export function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000
  const phi1 = lat1 * Math.PI / 180
  const phi2 = lat2 * Math.PI / 180
  const dPhi = (lat2 - lat1) * Math.PI / 180
  const dLambda = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dPhi / 2) ** 2 + Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}
