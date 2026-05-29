import { useState } from 'react'
import { MapPin, ChevronLeft, Settings, Sliders, Sun, Zap } from 'lucide-react'

const ENVIRONMENT_OPTIONS = [
  { value: 'outdoor', label: 'Outdoor', desc: 'Open air, direct sunlight exposure', icon: '☀️' },
  { value: 'highway', label: 'Highway', desc: 'High-speed traffic corridor', icon: '🛣️' },
  { value: 'semi', label: 'Semi-outdoor', desc: 'Covered but exposed to ambient light', icon: '🏙️' },
  { value: 'indoor', label: 'Indoor', desc: 'Shopping mall, airport, interior', icon: '🏬' },
]

const LOCATION_TYPES = [
  { value: 'highway', label: 'Highway / Expressway' },
  { value: 'arterial', label: 'Main Road / Arterial' },
  { value: 'urban', label: 'Urban Junction' },
  { value: 'retail', label: 'Retail / Shopping Area' },
  { value: 'corporate', label: 'Office / Corporate Park' },
  { value: 'residential', label: 'Residential Area' },
  { value: 'airport', label: 'Airport / Transport Hub' },
  { value: 'stadium', label: 'Stadium / Events Venue' },
]

export default function SiteParamsForm({ location, onSubmit, onBack }) {
  const [params, setParams] = useState({
    minViewingDistance: 10,
    maxViewingDistance: 80,
    roadSpeedKmh: location?.estimatedTrafficKmh || 50,
    environment: 'outdoor',
    sunExposure: 'direct',
    facadeWidth: '',
    facadeHeight: '',
    mountingHeight: 5,
    locationType: location?.locationType || 'arterial',
    installAngle: 0,
    additionalNotes: '',
  })

  const set = (k, v) => setParams(p => ({ ...p, [k]: v }))

  function handleSubmit(e) {
    e.preventDefault()
    onSubmit({
      ...params,
      minViewingDistance: +params.minViewingDistance,
      maxViewingDistance: +params.maxViewingDistance,
      roadSpeedKmh: +params.roadSpeedKmh,
      facadeWidth: params.facadeWidth ? +params.facadeWidth : null,
      facadeHeight: params.facadeHeight ? +params.facadeHeight : null,
      mountingHeight: +params.mountingHeight,
      installAngle: +params.installAngle,
    })
  }

  return (
    <div className="animate-slide-up max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="text-gray-400 hover:text-white transition-colors">
          <ChevronLeft size={20} />
        </button>
        <div>
          <h2 className="text-xl font-display font-bold text-white">Site Parameters</h2>
          <div className="flex items-center gap-1.5 text-gray-400 text-xs mt-0.5">
            <MapPin size={11} className="text-brand-400" />
            {location?.name || location?.displayName?.split(',')[0]}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Environment */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Sun size={16} className="text-accent-400" />
            <h3 className="section-title text-base">Installation Environment</h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {ENVIRONMENT_OPTIONS.map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => set('environment', opt.value)}
                className={`rounded-xl p-3 text-left border transition-all duration-200 ${
                  params.environment === opt.value
                    ? 'bg-brand-600/30 border-brand-500/60 text-white'
                    : 'bg-gray-800/40 border-gray-700/40 text-gray-400 hover:border-gray-600'
                }`}
              >
                <div className="text-xl mb-1">{opt.icon}</div>
                <div className="font-semibold text-xs">{opt.label}</div>
                <div className="text-xs opacity-70 mt-0.5 leading-tight">{opt.desc}</div>
              </button>
            ))}
          </div>

          {params.environment !== 'indoor' && (
            <div className="mt-4">
              <label className="label">Sun Exposure</label>
              <div className="flex gap-3">
                {['direct', 'partial', 'shaded'].map(v => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => set('sunExposure', v)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                      params.sunExposure === v
                        ? 'bg-accent-500/20 border-accent-500/50 text-accent-400'
                        : 'bg-gray-800/40 border-gray-700/40 text-gray-400 hover:border-gray-600'
                    }`}
                  >
                    {v.charAt(0).toUpperCase() + v.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Viewing distances */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Sliders size={16} className="text-brand-400" />
            <h3 className="section-title text-base">Viewing Distance & Traffic</h3>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Minimum Viewing Distance (m)</label>
              <input
                type="number" min="1" max="500" step="0.5"
                className="input-field"
                value={params.minViewingDistance}
                onChange={e => set('minViewingDistance', e.target.value)}
                required
              />
              <p className="text-xs text-gray-500 mt-1">Closest viewer point</p>
            </div>
            <div>
              <label className="label">Maximum Viewing Distance (m)</label>
              <input
                type="number" min="1" max="2000" step="1"
                className="input-field"
                value={params.maxViewingDistance}
                onChange={e => set('maxViewingDistance', e.target.value)}
                required
              />
              <p className="text-xs text-gray-500 mt-1">Farthest impact point</p>
            </div>
            <div>
              <label className="label">Traffic Speed (km/h)</label>
              <input
                type="number" min="0" max="200" step="5"
                className="input-field"
                value={params.roadSpeedKmh}
                onChange={e => set('roadSpeedKmh', e.target.value)}
                required
              />
              <p className="text-xs text-gray-500 mt-1">Average vehicle speed</p>
            </div>
          </div>
        </div>

        {/* Physical parameters */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Settings size={16} className="text-green-400" />
            <h3 className="section-title text-base">Physical Site Parameters</h3>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="label">Available Facade Width (m)</label>
              <input
                type="number" min="0.5" max="100" step="0.5"
                className="input-field"
                value={params.facadeWidth}
                onChange={e => set('facadeWidth', e.target.value)}
                placeholder="Optional"
              />
            </div>
            <div>
              <label className="label">Available Facade Height (m)</label>
              <input
                type="number" min="0.5" max="50" step="0.5"
                className="input-field"
                value={params.facadeHeight}
                onChange={e => set('facadeHeight', e.target.value)}
                placeholder="Optional"
              />
            </div>
            <div>
              <label className="label">Mounting Height (m)</label>
              <input
                type="number" min="1" max="100" step="0.5"
                className="input-field"
                value={params.mountingHeight}
                onChange={e => set('mountingHeight', e.target.value)}
                required
              />
              <p className="text-xs text-gray-500 mt-1">Bottom of screen from ground</p>
            </div>
            <div>
              <label className="label">Install Angle (°)</label>
              <input
                type="number" min="-30" max="30" step="1"
                className="input-field"
                value={params.installAngle}
                onChange={e => set('installAngle', e.target.value)}
              />
              <p className="text-xs text-gray-500 mt-1">Tilt from vertical (+ = forward)</p>
            </div>
          </div>

          <div className="mt-4">
            <label className="label">Location Type</label>
            <select
              className="input-field"
              value={params.locationType}
              onChange={e => set('locationType', e.target.value)}
            >
              {LOCATION_TYPES.map(lt => (
                <option key={lt.value} value={lt.value}>{lt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Notes */}
        <div className="card">
          <label className="label">Additional Notes / Special Requirements</label>
          <textarea
            className="input-field min-h-[80px] resize-none"
            placeholder="e.g. Corner building, near traffic signal, facing west, multiple angles of visibility..."
            value={params.additionalNotes}
            onChange={e => set('additionalNotes', e.target.value)}
          />
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={onBack} className="btn-secondary">
            Back
          </button>
          <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2 text-base">
            <Zap size={16} />
            Generate LED Recommendation
          </button>
        </div>
      </form>
    </div>
  )
}
