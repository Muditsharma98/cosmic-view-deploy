import { useState, useEffect, useRef, useCallback } from 'react'
import { MapPin, Search, Loader2, ChevronLeft, Navigation, Zap } from 'lucide-react'
import { geocodeAddress, getPlaceDetails } from '../utils/locationService.js'
import SatelliteMap from './SatelliteMap.jsx'

export default function LocationSearch({ onLocationSelected, onBack }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState(null)
  const [loadingDetails, setLoadingDetails] = useState(false)
  const [error, setError] = useState('')
  const debounceRef = useRef(null)

  const search = useCallback(async (q) => {
    if (!q || q.length < 3) { setResults([]); return }
    setLoading(true)
    setError('')
    try {
      const res = await geocodeAddress(q)
      setResults(res)
    } catch {
      setError('Search failed. Check your internet connection.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => search(query), 500)
    return () => clearTimeout(debounceRef.current)
  }, [query, search])

  async function selectResult(result) {
    setLoadingDetails(true)
    setResults([])
    setQuery(result.displayName)
    try {
      const details = await getPlaceDetails(result.lat, result.lon)
      const merged = { ...result, ...(details || {}), lat: result.lat, lon: result.lon }
      setSelected(merged)
    } catch {
      setSelected(result)
    } finally {
      setLoadingDetails(false)
    }
  }

  function handleUseLocation() {
    if (!navigator.geolocation) return
    setLoading(true)
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude: lat, longitude: lon } = pos.coords
      try {
        const details = await getPlaceDetails(lat, lon)
        const merged = { lat, lon, ...(details || {}), displayName: details?.displayName || `${lat.toFixed(5)}, ${lon.toFixed(5)}` }
        setSelected(merged)
        setQuery(merged.displayName || '')
      } finally {
        setLoading(false)
      }
    }, () => setLoading(false))
  }

  return (
    <div className="animate-slide-up max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="text-gray-400 hover:text-white transition-colors">
          <ChevronLeft size={20} />
        </button>
        <div>
          <h2 className="text-xl font-display font-bold text-white">Find Your Billboard Site</h2>
          <p className="text-gray-400 text-sm">Search for any shop, office, mall, highway or property</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Search Panel */}
        <div className="flex flex-col gap-4">
          {/* Search input */}
          <div className="card">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                className="input-field pl-10 pr-24"
                placeholder="Search address, landmark, area..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                autoFocus
              />
              <button
                onClick={handleUseLocation}
                title="Use my current location"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-400 transition-colors"
              >
                <Navigation size={15} />
              </button>
            </div>

            {/* Results dropdown */}
            {(loading || results.length > 0) && (
              <div className="mt-2 space-y-1 max-h-64 overflow-y-auto">
                {loading && (
                  <div className="flex items-center gap-2 px-3 py-3 text-gray-400 text-sm">
                    <Loader2 size={14} className="animate-spin" />
                    Searching...
                  </div>
                )}
                {results.map((r, i) => (
                  <button
                    key={i}
                    onClick={() => selectResult(r)}
                    className="w-full flex items-start gap-2 px-3 py-2.5 rounded-lg hover:bg-brand-600/20 text-left transition-colors"
                  >
                    <MapPin size={14} className="text-brand-400 mt-0.5 shrink-0" />
                    <span className="text-sm text-gray-200 leading-snug">{r.displayName}</span>
                  </button>
                ))}
              </div>
            )}
            {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
          </div>

          {/* Selected location details */}
          {loadingDetails && (
            <div className="card flex items-center gap-3 text-gray-400">
              <Loader2 size={16} className="animate-spin text-brand-400" />
              <span className="text-sm">Fetching location details...</span>
            </div>
          )}

          {selected && !loadingDetails && (
            <div className="card animate-fade-in">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-9 h-9 bg-brand-600/20 rounded-xl flex items-center justify-center shrink-0">
                  <MapPin size={16} className="text-brand-400" />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-white text-sm truncate">
                    {selected.name || selected.displayName?.split(',')[0]}
                  </div>
                  <div className="text-gray-400 text-xs mt-0.5 line-clamp-2">{selected.displayName}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="stat-card">
                  <span className="text-xs text-gray-400">Location Type</span>
                  <span className="text-sm font-semibold text-white capitalize">{selected.locationType || 'roadside'}</span>
                </div>
                <div className="stat-card">
                  <span className="text-xs text-gray-400">Est. Traffic Speed</span>
                  <span className="text-sm font-semibold text-white">{selected.estimatedTrafficKmh || 50} km/h</span>
                </div>
                <div className="stat-card">
                  <span className="text-xs text-gray-400">Latitude</span>
                  <span className="text-sm font-semibold text-white">{selected.lat?.toFixed(5)}</span>
                </div>
                <div className="stat-card">
                  <span className="text-xs text-gray-400">Longitude</span>
                  <span className="text-sm font-semibold text-white">{selected.lon?.toFixed(5)}</span>
                </div>
              </div>

              <button
                onClick={() => onLocationSelected(selected)}
                className="btn-primary w-full justify-center flex items-center gap-2"
              >
                <Zap size={16} />
                Analyse This Site
              </button>
            </div>
          )}
        </div>

        {/* Map Panel */}
        <div className="card p-0 overflow-hidden min-h-[400px]">
          <SatelliteMap
            lat={selected?.lat}
            lon={selected?.lon}
            locationName={selected?.name}
            onMapClick={async (lat, lon) => {
              setLoadingDetails(true)
              try {
                const details = await getPlaceDetails(lat, lon)
                const merged = { lat, lon, ...(details || {}), displayName: details?.displayName || `${lat.toFixed(5)}, ${lon.toFixed(5)}` }
                setSelected(merged)
                setQuery(merged.displayName || '')
              } finally {
                setLoadingDetails(false)
              }
            }}
          />
        </div>
      </div>
    </div>
  )
}

