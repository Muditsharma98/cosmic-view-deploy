/**
 * LED Billboard Calculation Engine
 * All formulas based on industry standards (SMPTE, ISF, SIA guidelines)
 */

// Standard pixel pitch tiers available in market
export const PIXEL_PITCH_OPTIONS = [
  { pitch: 1.5, label: 'P1.5', minDist: 1.5, maxDist: 5, indoorOnly: true },
  { pitch: 2.0, label: 'P2', minDist: 2, maxDist: 8, indoorOnly: true },
  { pitch: 2.5, label: 'P2.5', minDist: 2.5, maxDist: 10, indoorOnly: true },
  { pitch: 3.0, label: 'P3', minDist: 3, maxDist: 15, indoorOnly: false },
  { pitch: 4.0, label: 'P4', minDist: 4, maxDist: 20, indoorOnly: false },
  { pitch: 5.0, label: 'P5', minDist: 5, maxDist: 25, indoorOnly: false },
  { pitch: 6.0, label: 'P6', minDist: 6, maxDist: 30, indoorOnly: false },
  { pitch: 8.0, label: 'P8', minDist: 8, maxDist: 50, indoorOnly: false },
  { pitch: 10.0, label: 'P10', minDist: 10, maxDist: 80, indoorOnly: false },
  { pitch: 16.0, label: 'P16', minDist: 16, maxDist: 160, indoorOnly: false },
  { pitch: 20.0, label: 'P20', minDist: 20, maxDist: 200, indoorOnly: false },
]

// LED module standard sizes (width x height in mm)
export const MODULE_SIZES = {
  indoor: { w: 320, h: 160 },
  outdoor: { w: 320, h: 160 },
}

// Cabinet standard sizes in mm
export const CABINET_SIZES = [
  { w: 960, h: 960, label: '960×960' },
  { w: 1000, h: 1000, label: '1000×1000' },
  { w: 640, h: 480, label: '640×480' },
  { w: 960, h: 480, label: '960×480' },
]

/**
 * Recommend pixel pitch based on minimum viewing distance
 * Formula: PP (mm) = Distance (m) / 3.438
 * Industry variant: PP = Distance (m) × 0.3 (conservative outdoor)
 */
export function recommendPixelPitch(minViewingDistance, environment = 'outdoor') {
  // Optimal: human eye resolves ~1 arc-minute; at 1m that's 0.29mm → PP ≈ dist/3438*1000
  const idealPitch = (minViewingDistance * 1000) / 3438
  // For advertising (not pixel-perfect), use relaxed formula
  const advertisingPitch = minViewingDistance * 0.3

  const targetPitch = environment === 'indoor' ? idealPitch : Math.max(idealPitch, advertisingPitch * 0.8)

  // Find closest available pitch
  const filtered = environment === 'indoor'
    ? PIXEL_PITCH_OPTIONS
    : PIXEL_PITCH_OPTIONS.filter(p => !p.indoorOnly)

  let best = filtered[0]
  for (const p of filtered) {
    if (p.pitch >= targetPitch && p.pitch < best.pitch) best = p
    if (best.pitch < targetPitch) best = p
  }

  // Final best: smallest pitch that comfortably covers min viewing distance
  const suitable = filtered.filter(p => p.minDist <= minViewingDistance)
  if (suitable.length > 0) {
    best = suitable.reduce((a, b) => (a.pitch < b.pitch ? a : b))
  }

  return { ...best, idealPitch: +targetPitch.toFixed(2) }
}

/**
 * Calculate minimum and optimal viewing distances from pixel pitch
 */
export function getViewingDistances(pixelPitchMm) {
  return {
    minimum: +(pixelPitchMm * 3.438).toFixed(1),          // pixels just merge
    optimal: +(pixelPitchMm * 3438 / 1000 * 3).toFixed(1), // comfortable viewing
    maximum: +(pixelPitchMm * 1000).toFixed(0),             // max legibility
  }
}

/**
 * Recommend screen size based on location type and road speed
 */
export function recommendScreenSize(params) {
  const { viewingDistance, roadSpeedKmh = 50, locationType, facadeWidth, facadeHeight } = params

  // Reading time budget (seconds) based on speed
  const readingTime = roadSpeedKmh > 0
    ? Math.min(5, (viewingDistance / (roadSpeedKmh / 3.6)) * 0.6)
    : 8

  // Angular size for legibility: text should subtend ≥ 0.007 radians per character height
  const minTextHeightM = viewingDistance * 0.007 * 8  // 8× safety factor for billboards
  const recommendedHeightM = Math.max(minTextHeightM, 1.5)

  // Aspect ratio: 16:9 standard, 3:1 for highway
  const aspectRatio = roadSpeedKmh > 80 ? 3 : roadSpeedKmh > 40 ? 2 : 16 / 9

  let width = recommendedHeightM * aspectRatio
  let height = recommendedHeightM

  // Clamp to available facade if provided
  if (facadeWidth) width = Math.min(width, facadeWidth * 0.85)
  if (facadeHeight) height = Math.min(height, facadeHeight * 0.8)

  // Round to nearest 0.5m for practical sizing
  width = Math.round(width * 2) / 2
  height = Math.round(height * 2) / 2

  // Size categories
  let sizeCategory = 'Small'
  if (width >= 10) sizeCategory = 'Mega Billboard'
  else if (width >= 6) sizeCategory = 'Large'
  else if (width >= 3) sizeCategory = 'Medium'

  return {
    width,
    height,
    area: +(width * height).toFixed(1),
    aspectRatio: `${Math.round(width / height * 10) / 10}:1`,
    readingTime: +readingTime.toFixed(1),
    sizeCategory,
  }
}

/**
 * Calculate viewing angles and coverage zone
 */
export function calculateViewingAngles(params) {
  const { screenWidth, screenHeight, mountingHeight, viewingDistance } = params

  // Half-angles from center of screen
  const hHalfAngle = Math.atan(screenWidth / 2 / viewingDistance) * (180 / Math.PI)
  const vHalfAngle = Math.atan(screenHeight / 2 / viewingDistance) * (180 / Math.PI)

  // Down-tilt angle for optimal viewer eye height (1.6m)
  const eyeHeight = 1.6
  const tiltAngle = Math.atan((mountingHeight - eyeHeight) / viewingDistance) * (180 / Math.PI)

  // Coverage width at street level
  const maxHAngle = 70 // LED panels: ±70° H
  const coverageWidth = 2 * viewingDistance * Math.tan((maxHAngle * Math.PI) / 180)

  // Optimal cone: ±30° is best quality zone
  const optimalZoneWidth = 2 * viewingDistance * Math.tan((30 * Math.PI) / 180)

  return {
    horizontalFOV: +(hHalfAngle * 2).toFixed(1),
    verticalFOV: +(vHalfAngle * 2).toFixed(1),
    recommendedTiltDeg: +tiltAngle.toFixed(1),
    coverageWidthM: +coverageWidth.toFixed(1),
    optimalZoneWidthM: +optimalZoneWidth.toFixed(1),
  }
}

/**
 * Brightness recommendation based on environment and ambient light
 */
export function recommendBrightness(environment, sunExposure = 'direct') {
  const table = {
    indoor:     { min: 800,  optimal: 1200,  max: 2000,  unit: 'nits' },
    semi:       { min: 2000, optimal: 3500,  max: 5000,  unit: 'nits' },
    outdoor_shade: { min: 3000, optimal: 5000, max: 6000, unit: 'nits' },
    outdoor:    { min: 5000, optimal: 7500,  max: 10000, unit: 'nits' },
    highway:    { min: 6000, optimal: 8000,  max: 12000, unit: 'nits' },
  }

  const key = environment === 'outdoor'
    ? (sunExposure === 'direct' ? 'outdoor' : 'outdoor_shade')
    : environment === 'highway' ? 'highway'
    : environment === 'semi' ? 'semi' : 'indoor'

  return table[key] || table.outdoor
}

/**
 * Power and cost estimation
 */
export function estimatePowerAndCost(params) {
  const { screenWidth, screenHeight, pixelPitch, environment } = params
  const area = screenWidth * screenHeight

  // Average power density by pitch (W/m²) — typical values
  const powerDensity = {
    1.5: 600, 2.0: 500, 2.5: 450, 3.0: 400,
    4.0: 350, 5.0: 300, 6.0: 280, 8.0: 250,
    10.0: 220, 16.0: 200, 20.0: 180,
  }
  const wPerSqm = powerDensity[pixelPitch] || 300
  const maxPowerW = area * wPerSqm
  const avgPowerW = maxPowerW * 0.4 // typical content: ~40% load

  // Rough cost per sqm (USD) by environment
  const costPerSqm = environment === 'indoor'
    ? { min: 800, max: 1500 }
    : { min: 400, max: 900 }

  const costMin = area * costPerSqm.min
  const costMax = area * costPerSqm.max

  // Annual electricity cost (12h/day, $0.12/kWh)
  const annualKwh = (avgPowerW / 1000) * 12 * 365
  const annualElecCost = annualKwh * 0.12

  return {
    maxPowerKW: +(maxPowerW / 1000).toFixed(2),
    avgPowerKW: +(avgPowerW / 1000).toFixed(2),
    estimatedCostUSD: { min: Math.round(costMin), max: Math.round(costMax) },
    annualElecCostUSD: Math.round(annualElecCost),
    annualKwh: Math.round(annualKwh),
  }
}

/**
 * Calculate total pixel resolution
 */
export function calculateResolution(screenWidth, screenHeight, pixelPitchMm) {
  const ppM = pixelPitchMm / 1000
  const cols = Math.floor(screenWidth / ppM)
  const rows = Math.floor(screenHeight / ppM)
  const total = cols * rows
  const megapixels = +(total / 1_000_000).toFixed(2)

  let resLabel = 'SD'
  if (cols >= 3840) resLabel = '4K UHD'
  else if (cols >= 1920) resLabel = 'Full HD'
  else if (cols >= 1280) resLabel = 'HD'
  else if (cols >= 640) resLabel = 'VGA'

  return { cols, rows, total, megapixels, resLabel }
}

/**
 * Master function: full LED recommendation from site parameters
 */
export function generateFullRecommendation(siteParams) {
  const {
    minViewingDistance,
    maxViewingDistance,
    roadSpeedKmh = 50,
    environment = 'outdoor',
    sunExposure = 'direct',
    facadeWidth,
    facadeHeight,
    mountingHeight = 5,
    locationType = 'roadside',
  } = siteParams

  const pitchRec = recommendPixelPitch(minViewingDistance, environment)
  const sizeRec = recommendScreenSize({
    viewingDistance: minViewingDistance,
    roadSpeedKmh,
    locationType,
    facadeWidth,
    facadeHeight,
  })
  const angles = calculateViewingAngles({
    screenWidth: sizeRec.width,
    screenHeight: sizeRec.height,
    mountingHeight,
    viewingDistance: minViewingDistance,
  })
  const brightness = recommendBrightness(environment, sunExposure)
  const resolution = calculateResolution(sizeRec.width, sizeRec.height, pitchRec.pitch)
  const power = estimatePowerAndCost({
    screenWidth: sizeRec.width,
    screenHeight: sizeRec.height,
    pixelPitch: pitchRec.pitch,
    environment,
  })
  const viewDist = getViewingDistances(pitchRec.pitch)

  // Impact score (0–100): combination of visibility, size, and location factors
  const impactScore = Math.min(100, Math.round(
    (sizeRec.area / 20) * 30 +
    (Math.min(maxViewingDistance, 200) / 200) * 30 +
    (resolution.cols / 2000) * 20 +
    (environment === 'outdoor' ? 20 : 10)
  ))

  return {
    pixelPitch: pitchRec,
    screenSize: sizeRec,
    viewingAngles: angles,
    brightness,
    resolution,
    power,
    viewingDistances: viewDist,
    impactScore,
    recommendations: buildRecommendations({ pitchRec, sizeRec, environment, roadSpeedKmh }),
  }
}

function buildRecommendations({ pitchRec, sizeRec, environment, roadSpeedKmh }) {
  const tips = []
  if (roadSpeedKmh > 60) {
    tips.push({ type: 'warning', text: 'High-speed traffic: Keep message under 7 words per slide. Use bold, high-contrast content.' })
  }
  if (environment === 'outdoor' && pitchRec.pitch < 4) {
    tips.push({ type: 'info', text: `Fine pitch (${pitchRec.label}) recommended for close viewing distance. Consider weatherproofing rating IP65+.` })
  }
  if (sizeRec.area > 30) {
    tips.push({ type: 'success', text: 'Large format screen — ideal for maximum brand impact and premium pricing.' })
  }
  if (sizeRec.readingTime < 2) {
    tips.push({ type: 'warning', text: 'Limited reading time due to traffic speed. Use animated content with single key message.' })
  }
  tips.push({ type: 'info', text: 'Recommended refresh rate: ≥3840 Hz for broadcast-compatible flicker-free appearance.' })
  tips.push({ type: 'info', text: 'Include auto-brightness sensor to maintain visibility from sunrise to night automatically.' })
  return tips
}
