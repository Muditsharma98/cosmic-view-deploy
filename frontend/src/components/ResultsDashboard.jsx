import { useState } from 'react'
import {
  Monitor, MapPin, Download, RefreshCw, Star, Zap, Eye,
  Sun, DollarSign, AlertTriangle, CheckCircle, Info, Maximize2
} from 'lucide-react'
import SatelliteMap from './SatelliteMap.jsx'
import ImpactMeter from './ImpactMeter.jsx'
import SpecTable from './SpecTable.jsx'
import ViewingDiagram from './ViewingDiagram.jsx'
import { generateProposalPDF } from '../utils/pdfReport.js'

// true when running as an iOS PWA saved to home screen
const isIOSStandalone = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) && window.navigator.standalone === true

// true for any iOS browser (Safari, PWA, Chrome-on-iOS, etc.)
const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream

export default function ResultsDashboard({ location, siteParams, recommendation, companyName, onReset }) {
  const [generatingPDF, setGeneratingPDF] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [pdfOverlay, setPdfOverlay] = useState(null) // { url, filename }

  function closePdfOverlay() {
    if (pdfOverlay?.url) URL.revokeObjectURL(pdfOverlay.url)
    setPdfOverlay(null)
  }

  async function downloadPDF() {
    setGeneratingPDF(true)
    try {
      const doc = await generateProposalPDF({ location, recommendation, siteParams, companyName })
      const locSlug = (location?.name || 'site').replace(/\s+/g, '_').substring(0, 30)
      const filename = `LED_Proposal_${locSlug}_${new Date().toISOString().slice(0, 10)}.pdf`
      const blob = doc.output('blob')

      if (isIOS()) {
        // iOS PWA (standalone) blocks window.open entirely.
        // iOS Safari also ignores the `download` attribute on anchors.
        // Best cross-iOS approach: show PDF in a full-screen in-app overlay;
        // the user then taps the share sheet (↗) to save / AirDrop / print.
        const url = URL.createObjectURL(blob)
        setPdfOverlay({ url, filename })
      } else {
        doc.save(filename)
      }
    } finally {
      setGeneratingPDF(false)
    }
  }

  const { pixelPitch, screenSize, viewingAngles, brightness, resolution, power, viewingDistances, impactScore } = recommendation
  const rec = recommendation

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'specs', label: 'Full Specs' },
    { key: 'angles', label: 'Viewing Analysis' },
    { key: 'map', label: 'Site Map' },
  ]

  return (
    <div className="animate-slide-up max-w-7xl mx-auto space-y-5">
      {/* Top bar */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
            <MapPin size={11} className="text-brand-400" />
            {location?.displayName?.substring(0, 80)}
          </div>
          <h2 className="text-2xl font-display font-bold text-white">LED Recommendation Report</h2>
        </div>
        <div className="flex gap-3">
          <button onClick={onReset} className="btn-secondary flex items-center gap-2 text-sm">
            <RefreshCw size={14} />
            New Analysis
          </button>
          <button
            onClick={downloadPDF}
            disabled={generatingPDF}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            {generatingPDF ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Generating...</>
            ) : (
              <><Download size={14} />Download PDF Proposal</>
            )}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-900/60 rounded-xl border border-white/8 w-fit">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === t.key
                ? 'bg-brand-600 text-white shadow-lg'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW TAB ────────────────────────────────────────────────── */}
      {activeTab === 'overview' && (
        <div className="space-y-5 animate-fade-in">
          {/* Hero stats row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <HeroStat
              icon={<Star size={18} className="text-yellow-400" />}
              label="Impact Score"
              value={`${impactScore}/100`}
              sub={impactScore >= 75 ? 'Excellent' : impactScore >= 50 ? 'Good' : 'Fair'}
              color="yellow"
            />
            <HeroStat
              icon={<Monitor size={18} className="text-brand-400" />}
              label="Pixel Pitch"
              value={pixelPitch.label}
              sub={`${pixelPitch.pitch}mm pitch`}
              color="blue"
            />
            <HeroStat
              icon={<Maximize2 size={18} className="text-green-400" />}
              label="Screen Size"
              value={`${screenSize.width} × ${screenSize.height}m`}
              sub={`${screenSize.area} m² · ${screenSize.sizeCategory}`}
              color="green"
            />
            <HeroStat
              icon={<Eye size={18} className="text-purple-400" />}
              label="Viewing Range"
              value={`${viewingDistances.minimum}–${viewingDistances.maximum}m`}
              sub={`Optimal: ${viewingDistances.optimal}m`}
              color="purple"
            />
          </div>

          {/* Main content: impact meter + key params */}
          <div className="grid lg:grid-cols-3 gap-5">
            <div className="card flex flex-col items-center justify-center gap-4 py-8">
              <ImpactMeter score={impactScore} />
              <div className="text-center">
                <div className="text-white font-semibold">{screenSize.sizeCategory} Billboard</div>
                <div className="text-gray-400 text-xs mt-1">{screenSize.readingTime}s reading time at {siteParams.roadSpeedKmh} km/h</div>
              </div>
            </div>

            <div className="lg:col-span-2 grid grid-cols-2 gap-4">
              <SpecBox title="Pixel Pitch" icon="🔲" items={[
                ['Recommended', pixelPitch.label],
                ['Pitch Size', `${pixelPitch.pitch} mm`],
                ['Min. Viewing Dist.', `${viewingDistances.minimum} m`],
                ['Optimal Distance', `${viewingDistances.optimal} m`],
              ]} />
              <SpecBox title="Screen Resolution" icon="📺" items={[
                ['Resolution', resolution.resLabel],
                ['Columns', resolution.cols.toLocaleString()],
                ['Rows', resolution.rows.toLocaleString()],
                ['Megapixels', `${resolution.megapixels} MP`],
              ]} />
              <SpecBox title="Brightness" icon="☀️" items={[
                ['Minimum', `${brightness.min.toLocaleString()} nits`],
                ['Optimal', `${brightness.optimal.toLocaleString()} nits`],
                ['Maximum', `${brightness.max.toLocaleString()} nits`],
                ['Auto-dimming', 'Required'],
              ]} />
              <SpecBox title="Power & Cost" icon="⚡" items={[
                ['Max Power', `${power.maxPowerKW} kW`],
                ['Avg Power', `${power.avgPowerKW} kW`],
                ['Est. Hardware', `$${power.estimatedCostUSD.min.toLocaleString()}+`],
                ['Annual Energy', `${power.annualKwh.toLocaleString()} kWh`],
              ]} />
            </div>
          </div>

          {/* Recommendations */}
          <div className="card">
            <h3 className="section-title mb-4">Expert Recommendations</h3>
            <div className="space-y-3">
              {rec.recommendations.map((r, i) => (
                <RecommendationCard key={i} rec={r} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── FULL SPECS TAB ───────────────────────────────────────────────── */}
      {activeTab === 'specs' && (
        <div className="space-y-5 animate-fade-in">
          <div className="grid md:grid-cols-2 gap-5">
            <SpecTable title="Pixel Pitch & Display" rows={[
              ['Recommended Pixel Pitch', pixelPitch.label],
              ['Pitch Size', `${pixelPitch.pitch} mm`],
              ['Calculated Ideal Pitch', `${pixelPitch.idealPitch} mm`],
              ['Minimum Viewing Distance', `${viewingDistances.minimum} m`],
              ['Optimal Viewing Distance', `${viewingDistances.optimal} m`],
              ['Maximum Viewing Distance', `${viewingDistances.maximum} m`],
            ]} />
            <SpecTable title="Screen Size & Layout" rows={[
              ['Width', `${screenSize.width} m`],
              ['Height', `${screenSize.height} m`],
              ['Total Area', `${screenSize.area} m²`],
              ['Aspect Ratio', screenSize.aspectRatio],
              ['Category', screenSize.sizeCategory],
              ['Reading Time', `${screenSize.readingTime}s at ${siteParams.roadSpeedKmh} km/h`],
            ]} />
            <SpecTable title="Resolution" rows={[
              ['Horizontal Pixels', resolution.cols.toLocaleString()],
              ['Vertical Pixels', resolution.rows.toLocaleString()],
              ['Total Pixels', resolution.total.toLocaleString()],
              ['Megapixels', `${resolution.megapixels} MP`],
              ['Resolution Class', resolution.resLabel],
            ]} />
            <SpecTable title="Brightness & Environment" rows={[
              ['Environment', siteParams.environment?.toUpperCase()],
              ['Sun Exposure', siteParams.sunExposure?.toUpperCase() || 'DIRECT'],
              ['Min Brightness', `${brightness.min.toLocaleString()} nits`],
              ['Optimal Brightness', `${brightness.optimal.toLocaleString()} nits`],
              ['Max Brightness', `${brightness.max.toLocaleString()} nits`],
              ['Weatherproofing', 'IP65 minimum (outdoor)'],
            ]} />
            <SpecTable title="Viewing Angles" rows={[
              ['Horizontal FOV', `${viewingAngles.horizontalFOV}°`],
              ['Vertical FOV', `${viewingAngles.verticalFOV}°`],
              ['Recommended Tilt', `${viewingAngles.recommendedTiltDeg}°`],
              ['Street Coverage Width', `${viewingAngles.coverageWidthM} m`],
              ['Optimal Zone Width', `${viewingAngles.optimalZoneWidthM} m`],
            ]} />
            <SpecTable title="Power & Investment" rows={[
              ['Max Power', `${power.maxPowerKW} kW`],
              ['Average Power (40%)', `${power.avgPowerKW} kW`],
              ['Annual Energy', `${power.annualKwh.toLocaleString()} kWh`],
              ['Annual Elec. Cost', `~$${power.annualElecCostUSD.toLocaleString()} USD`],
              ['Hardware Estimate', `$${power.estimatedCostUSD.min.toLocaleString()}–$${power.estimatedCostUSD.max.toLocaleString()} USD`],
            ]} />
          </div>

          {/* Standard specs */}
          <div className="card">
            <h3 className="section-title mb-4">Recommended Technical Standards</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { spec: 'Refresh Rate', value: '≥3840 Hz', note: 'Broadcast & camera-friendly' },
                { spec: 'Contrast Ratio', value: '≥3000:1', note: 'Outdoor legibility' },
                { spec: 'Color Gamut', value: '≥120% NTSC', note: 'Vibrant brand colors' },
                { spec: 'Gray Scale', value: '16-bit', note: '65536 levels per channel' },
                { spec: 'Module Flatness', value: '<0.5mm', note: 'Seamless display surface' },
                { spec: 'Operating Temp', value: '-20°C to +60°C', note: 'All-weather operation' },
                { spec: 'Cabinet Material', value: 'Die-cast aluminium', note: 'Lightweight, heat dissipation' },
                { spec: 'CMS', value: 'Cloud-based', note: 'Remote content scheduling' },
              ].map(item => (
                <div key={item.spec} className="stat-card">
                  <div className="flex justify-between items-start">
                    <span className="text-gray-400 text-xs">{item.spec}</span>
                    <span className="text-white font-bold text-sm">{item.value}</span>
                  </div>
                  <span className="text-gray-500 text-xs">{item.note}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── VIEWING ANALYSIS TAB ─────────────────────────────────────────── */}
      {activeTab === 'angles' && (
        <div className="space-y-5 animate-fade-in">
          <ViewingDiagram recommendation={recommendation} siteParams={siteParams} />
        </div>
      )}

      {/* ── SITE MAP TAB ──────────────────────────────────────────────────── */}
      {activeTab === 'map' && (
        <div className="animate-fade-in">
          <div className="card p-0 overflow-hidden" style={{ height: 520 }}>
            <SatelliteMap lat={location?.lat} lon={location?.lon} locationName={location?.name} />
          </div>
          <div className="grid sm:grid-cols-3 gap-4 mt-4">
            <div className="stat-card">
              <span className="text-xs text-gray-400">Coordinates</span>
              <span className="text-sm font-semibold text-white">{location?.lat?.toFixed(5)}, {location?.lon?.toFixed(5)}</span>
            </div>
            <div className="stat-card">
              <span className="text-xs text-gray-400">Location Type</span>
              <span className="text-sm font-semibold text-white capitalize">{location?.locationType || siteParams.locationType}</span>
            </div>
            <div className="stat-card">
              <span className="text-xs text-gray-400">Satellite Source</span>
              <span className="text-sm font-semibold text-white">Esri World Imagery</span>
            </div>
          </div>
        </div>
      )}

      {/* PDF CTA */}
      <div className="card bg-gradient-to-r from-brand-900/40 to-brand-800/20 border-brand-500/20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-display font-bold text-white mb-1">Ready to close the deal?</div>
            <div className="text-gray-400 text-sm">Download a 4-page professional PDF proposal with all specifications, calculations, and recommendations.</div>
          </div>
          <button
            onClick={downloadPDF}
            disabled={generatingPDF}
            className="btn-primary flex items-center gap-2 shrink-0"
          >
            {generatingPDF ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Building PDF...</>
            ) : (
              <><Download size={16} />Download Client Proposal</>
            )}
          </button>
        </div>
      </div>

      {/* iOS full-screen PDF overlay — shown instead of download because iOS
          PWA standalone mode blocks window.open and ignores the download attr */}
      {pdfOverlay && (
        <div className="fixed inset-0 z-50 flex flex-col bg-gray-950" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
          {/* Header bar */}
          <div className="flex items-center justify-between px-4 py-3 bg-gray-900 border-b border-white/10 shrink-0">
            <div className="min-w-0">
              <div className="font-semibold text-white text-sm truncate">LED Proposal PDF</div>
              <div className="text-gray-400 text-xs truncate">{pdfOverlay.filename}</div>
            </div>
            <div className="flex items-center gap-3 shrink-0 ml-3">
              <div className="flex items-center gap-1.5 bg-brand-600/20 border border-brand-500/30 rounded-lg px-3 py-1.5">
                <span className="text-brand-300 text-xs font-medium">Tap</span>
                <span className="text-lg leading-none">⎙</span>
                <span className="text-brand-300 text-xs font-medium">to save</span>
              </div>
              <button
                onClick={closePdfOverlay}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-700 text-gray-300 hover:bg-gray-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>
          </div>

          {/* iOS share-sheet hint banner */}
          <div className="bg-brand-900/60 border-b border-brand-500/20 px-4 py-2 text-center shrink-0">
            <p className="text-brand-300 text-xs">
              Tap the <strong>Share button ↗</strong> at the bottom of the screen → "Save to Files" or "Print"
            </p>
          </div>

          {/* PDF iframe — iOS renders PDFs natively inside iframes */}
          <iframe
            src={pdfOverlay.url}
            title="LED Proposal PDF"
            className="flex-1 w-full border-0"
            style={{ minHeight: 0 }}
          />
        </div>
      )}
    </div>
  )
}

function HeroStat({ icon, label, value, sub, color }) {
  const colors = {
    yellow: 'from-yellow-500/10 to-yellow-600/5 border-yellow-500/20',
    blue: 'from-brand-500/10 to-brand-600/5 border-brand-500/20',
    green: 'from-green-500/10 to-green-600/5 border-green-500/20',
    purple: 'from-purple-500/10 to-purple-600/5 border-purple-500/20',
  }
  return (
    <div className={`rounded-2xl p-4 border bg-gradient-to-br ${colors[color]} flex flex-col gap-2`}>
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-xs text-gray-400 font-medium">{label}</span>
      </div>
      <div className="text-xl font-display font-bold text-white">{value}</div>
      <div className="text-xs text-gray-400">{sub}</div>
    </div>
  )
}

function SpecBox({ title, icon, items }) {
  return (
    <div className="glass rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-base">{icon}</span>
        <span className="text-sm font-semibold text-white">{title}</span>
      </div>
      <div className="space-y-2">
        {items.map(([k, v]) => (
          <div key={k} className="flex justify-between text-xs">
            <span className="text-gray-400">{k}</span>
            <span className="text-white font-medium">{v}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function RecommendationCard({ rec }) {
  const configs = {
    warning: { icon: <AlertTriangle size={14} />, bg: 'bg-orange-500/10 border-orange-500/20', text: 'text-orange-400', label: 'Warning' },
    success: { icon: <CheckCircle size={14} />, bg: 'bg-green-500/10 border-green-500/20', text: 'text-green-400', label: 'Benefit' },
    info: { icon: <Info size={14} />, bg: 'bg-brand-500/10 border-brand-500/20', text: 'text-brand-400', label: 'Note' },
  }
  const c = configs[rec.type] || configs.info
  return (
    <div className={`flex items-start gap-3 p-3 rounded-xl border ${c.bg}`}>
      <span className={`${c.text} mt-0.5 shrink-0`}>{c.icon}</span>
      <div>
        <span className={`text-xs font-bold ${c.text} uppercase mr-2`}>{c.label}</span>
        <span className="text-gray-300 text-sm">{rec.text}</span>
      </div>
    </div>
  )
}
