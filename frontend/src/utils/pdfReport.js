/**
 * PDF Proposal Generator using jsPDF
 * Generates a professional client-ready LED recommendation report
 */
import { jsPDF } from 'jspdf'

const BRAND_BLUE = [42, 48, 229]
const BRAND_ORANGE = [249, 115, 22]
const DARK = [15, 23, 42]
const GRAY = [100, 116, 139]
const LIGHT_GRAY = [241, 245, 249]
const WHITE = [255, 255, 255]
const GREEN = [34, 197, 94]

function rgb(r, g, b) { return [r / 255, g / 255, b / 255] }

export async function generateProposalPDF(data) {
  const { location, recommendation, siteParams, companyName = 'CosmicView LED Solutions' } = data
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const W = 210
  const H = 297

  // ── Page 1: Cover ────────────────────────────────────────────────────
  // Background gradient simulation
  doc.setFillColor(...DARK)
  doc.rect(0, 0, W, H, 'F')

  // Accent bar top
  doc.setFillColor(...BRAND_BLUE)
  doc.rect(0, 0, W, 4, 'F')

  // Logo area / company name
  doc.setFontSize(28)
  doc.setTextColor(...WHITE)
  doc.setFont('helvetica', 'bold')
  doc.text(companyName, W / 2, 55, { align: 'center' })

  doc.setFontSize(11)
  doc.setTextColor(...BRAND_ORANGE)
  doc.setFont('helvetica', 'normal')
  doc.text('LED BILLBOARD INTELLIGENCE REPORT', W / 2, 64, { align: 'center' })

  // Divider
  doc.setDrawColor(...BRAND_BLUE)
  doc.setLineWidth(0.5)
  doc.line(30, 70, W - 30, 70)

  // Location box
  doc.setFillColor(30, 41, 59)
  doc.roundedRect(20, 80, W - 40, 40, 4, 4, 'F')
  doc.setFontSize(9)
  doc.setTextColor(...GRAY)
  doc.text('SITE LOCATION', 30, 92)
  doc.setFontSize(13)
  doc.setTextColor(...WHITE)
  doc.setFont('helvetica', 'bold')
  const locName = (location?.name || location?.displayName || 'Site Location').substring(0, 55)
  doc.text(locName, 30, 103)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...GRAY)
  const addr = (location?.displayName || '').substring(0, 80)
  doc.text(addr, 30, 112, { maxWidth: W - 60 })

  // Impact Score circle
  doc.setFillColor(...BRAND_BLUE)
  doc.circle(W / 2, 165, 28, 'F')
  doc.setFontSize(36)
  doc.setTextColor(...WHITE)
  doc.setFont('helvetica', 'bold')
  doc.text(String(recommendation.impactScore), W / 2, 171, { align: 'center' })
  doc.setFontSize(9)
  doc.setTextColor(...WHITE)
  doc.setFont('helvetica', 'normal')
  doc.text('/100', W / 2, 179, { align: 'center' })
  doc.setFontSize(10)
  doc.setTextColor(...BRAND_ORANGE)
  doc.text('IMPACT SCORE', W / 2, 199, { align: 'center' })

  // Key specs summary boxes
  const boxes = [
    { label: 'PIXEL PITCH', value: recommendation.pixelPitch.label, sub: `${recommendation.pixelPitch.pitch}mm` },
    { label: 'SCREEN SIZE', value: `${recommendation.screenSize.width}×${recommendation.screenSize.height}m`, sub: `${recommendation.screenSize.area} m²` },
    { label: 'RESOLUTION', value: recommendation.resolution.resLabel, sub: `${recommendation.resolution.cols}×${recommendation.resolution.rows}` },
  ]
  const bW = (W - 50) / 3
  boxes.forEach((b, i) => {
    const x = 15 + i * (bW + 10)
    doc.setFillColor(30, 41, 59)
    doc.roundedRect(x, 210, bW, 30, 3, 3, 'F')
    doc.setFontSize(7)
    doc.setTextColor(...GRAY)
    doc.text(b.label, x + bW / 2, 219, { align: 'center' })
    doc.setFontSize(12)
    doc.setTextColor(...WHITE)
    doc.setFont('helvetica', 'bold')
    doc.text(b.value, x + bW / 2, 228, { align: 'center' })
    doc.setFontSize(8)
    doc.setTextColor(...BRAND_ORANGE)
    doc.setFont('helvetica', 'normal')
    doc.text(b.sub, x + bW / 2, 235, { align: 'center' })
  })

  // Date and footer
  doc.setFontSize(8)
  doc.setTextColor(...GRAY)
  doc.text(`Generated: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`, W / 2, 270, { align: 'center' })
  doc.text('Confidential — Prepared exclusively for client review', W / 2, 276, { align: 'center' })

  doc.setFillColor(...BRAND_BLUE)
  doc.rect(0, H - 4, W, 4, 'F')

  // ── Page 2: Technical Specifications ─────────────────────────────────
  doc.addPage()
  pageHeader(doc, 'TECHNICAL SPECIFICATIONS', W)

  let y = 45
  y = sectionBlock(doc, 'PIXEL PITCH & DISPLAY', y, W, [
    ['Recommended Pixel Pitch', recommendation.pixelPitch.label],
    ['Pitch Size', `${recommendation.pixelPitch.pitch} mm`],
    ['Ideal Pitch (calculated)', `${recommendation.pixelPitch.idealPitch} mm`],
    ['Minimum Viewing Distance', `${recommendation.viewingDistances.minimum} m`],
    ['Optimal Viewing Distance', `${recommendation.viewingDistances.optimal} m`],
    ['Maximum Viewing Distance', `${recommendation.viewingDistances.maximum} m`],
  ])

  y = sectionBlock(doc, 'SCREEN SIZE & LAYOUT', y + 5, W, [
    ['Screen Width', `${recommendation.screenSize.width} m`],
    ['Screen Height', `${recommendation.screenSize.height} m`],
    ['Total Screen Area', `${recommendation.screenSize.area} m²`],
    ['Aspect Ratio', recommendation.screenSize.aspectRatio],
    ['Size Category', recommendation.screenSize.sizeCategory],
    ['Reading Time at Speed', `${recommendation.screenSize.readingTime}s`],
  ])

  y = sectionBlock(doc, 'RESOLUTION', y + 5, W, [
    ['Horizontal Pixels', recommendation.resolution.cols.toLocaleString()],
    ['Vertical Pixels', recommendation.resolution.rows.toLocaleString()],
    ['Total Pixels', recommendation.resolution.total.toLocaleString()],
    ['Megapixels', `${recommendation.resolution.megapixels} MP`],
    ['Resolution Class', recommendation.resolution.resLabel],
  ])

  pageFooter(doc, W, H, 2)

  // ── Page 3: Viewing Angles & Brightness ───────────────────────────────
  doc.addPage()
  pageHeader(doc, 'OPTICAL & ENVIRONMENTAL PARAMETERS', W)

  y = 45
  y = sectionBlock(doc, 'VIEWING ANGLES', y, W, [
    ['Horizontal Field of View', `${recommendation.viewingAngles.horizontalFOV}°`],
    ['Vertical Field of View', `${recommendation.viewingAngles.verticalFOV}°`],
    ['Recommended Down-Tilt', `${recommendation.viewingAngles.recommendedTiltDeg}°`],
    ['Coverage Width (street)', `${recommendation.viewingAngles.coverageWidthM} m`],
    ['Optimal Quality Zone Width', `${recommendation.viewingAngles.optimalZoneWidthM} m`],
  ])

  y = sectionBlock(doc, 'BRIGHTNESS REQUIREMENTS', y + 5, W, [
    ['Environment', siteParams.environment?.toUpperCase() || 'OUTDOOR'],
    ['Minimum Brightness', `${recommendation.brightness.min.toLocaleString()} nits`],
    ['Optimal Brightness', `${recommendation.brightness.optimal.toLocaleString()} nits`],
    ['Maximum Brightness', `${recommendation.brightness.max.toLocaleString()} nits`],
    ['Recommended', 'Auto-dimming sensor with manual override'],
    ['Certifications', 'IP65 weatherproofing (outdoor minimum)'],
  ])

  y = sectionBlock(doc, 'POWER & INVESTMENT ESTIMATE', y + 5, W, [
    ['Max Power Consumption', `${recommendation.power.maxPowerKW} kW`],
    ['Average Power (40% load)', `${recommendation.power.avgPowerKW} kW`],
    ['Annual Energy Usage', `${recommendation.power.annualKwh.toLocaleString()} kWh`],
    ['Est. Annual Electricity Cost', `₹${(recommendation.power.annualElecCostUSD * 83).toLocaleString()}/yr`],
    ['Hardware Cost Estimate', `$${recommendation.power.estimatedCostUSD.min.toLocaleString()}–$${recommendation.power.estimatedCostUSD.max.toLocaleString()} USD`],
  ])

  pageFooter(doc, W, H, 3)

  // ── Page 4: Recommendations & Tips ───────────────────────────────────
  doc.addPage()
  pageHeader(doc, 'EXPERT RECOMMENDATIONS', W)

  y = 45
  doc.setFillColor(20, 23, 84)
  doc.roundedRect(15, y, W - 30, 28, 4, 4, 'F')
  doc.setFontSize(9)
  doc.setTextColor(...BRAND_ORANGE)
  doc.setFont('helvetica', 'bold')
  doc.text('WHY THIS LED SOLUTION IS RIGHT FOR YOU', W / 2, y + 9, { align: 'center' })
  doc.setFontSize(8.5)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...WHITE)
  const pitch = recommendation.pixelPitch.label
  const size = `${recommendation.screenSize.width}×${recommendation.screenSize.height}m`
  doc.text(
    `Our analysis shows a ${pitch} LED panel at ${size} will deliver maximum visibility from`,
    W / 2, y + 17, { align: 'center', maxWidth: W - 40 }
  )
  doc.text(
    `${recommendation.viewingDistances.minimum}m–${recommendation.viewingDistances.maximum}m, achieving a ${recommendation.impactScore}/100 impact score for this location.`,
    W / 2, y + 24, { align: 'center', maxWidth: W - 40 }
  )

  y += 38

  recommendation.recommendations.forEach(r => {
    const color = r.type === 'warning' ? BRAND_ORANGE : r.type === 'success' ? GREEN : BRAND_BLUE
    doc.setFillColor(color[0], color[1], color[2])
    doc.circle(23, y + 3, 2.5, 'F')
    doc.setFontSize(8.5)
    doc.setTextColor(...DARK)
    doc.setFont('helvetica', 'normal')
    const lines = doc.splitTextToSize(r.text, W - 50)
    doc.text(lines, 30, y + 5)
    y += lines.length * 6 + 4
  })

  // Additional standard specs
  y += 5
  doc.setFillColor(...LIGHT_GRAY)
  doc.roundedRect(15, y, W - 30, 60, 4, 4, 'F')
  doc.setFontSize(9)
  doc.setTextColor(...DARK)
  doc.setFont('helvetica', 'bold')
  doc.text('STANDARD TECHNICAL REQUIREMENTS', 25, y + 10)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  const specs = [
    '• Refresh Rate: ≥3840 Hz (broadcast-compatible, zero flicker)',
    '• Contrast Ratio: ≥3000:1 for outdoor legibility',
    '• Color Gamut: ≥120% NTSC for vibrant brand colors',
    '• Module Flatness: <0.5mm deviation for seamless display surface',
    '• Operating Temperature: -20°C to +60°C (outdoor panels)',
    '• Warranty: ≥3 years on LED modules, ≥5 years on structure',
    '• Content Management: Cloud-based CMS with remote scheduling',
    '• Safety: CE, RoHS, FCC certified components',
  ]
  specs.forEach((s, i) => {
    doc.text(s, 25, y + 18 + i * 5.5)
  })

  pageFooter(doc, W, H, 4)

  return doc
}

function pageHeader(doc, title, W) {
  doc.setFillColor(...DARK)
  doc.rect(0, 0, W, 35, 'F')
  doc.setFillColor(...BRAND_BLUE)
  doc.rect(0, 0, W, 2, 'F')
  doc.setFontSize(7)
  doc.setTextColor(...GRAY)
  doc.setFont('helvetica', 'normal')
  doc.text('CosmicView LED Advisor', 15, 15)
  doc.setFontSize(13)
  doc.setTextColor(...WHITE)
  doc.setFont('helvetica', 'bold')
  doc.text(title, W / 2, 22, { align: 'center' })
  doc.setDrawColor(...BRAND_BLUE)
  doc.setLineWidth(0.3)
  doc.line(15, 30, W - 15, 30)
}

function pageFooter(doc, W, H, page) {
  doc.setFillColor(...DARK)
  doc.rect(0, H - 12, W, 12, 'F')
  doc.setFontSize(7)
  doc.setTextColor(...GRAY)
  doc.text('CosmicView LED Solutions — Confidential Client Proposal', 15, H - 5)
  doc.text(`Page ${page} of 4`, W - 15, H - 5, { align: 'right' })
}

function sectionBlock(doc, title, y, W, rows) {
  doc.setFillColor(...BRAND_BLUE)
  doc.roundedRect(15, y, W - 30, 7, 1, 1, 'F')
  doc.setFontSize(8)
  doc.setTextColor(...WHITE)
  doc.setFont('helvetica', 'bold')
  doc.text(title, 20, y + 5)
  y += 9

  rows.forEach((row, i) => {
    if (i % 2 === 0) {
      doc.setFillColor(...LIGHT_GRAY)
      doc.rect(15, y - 1, W - 30, 7, 'F')
    }
    doc.setFontSize(8.5)
    doc.setTextColor(...DARK)
    doc.setFont('helvetica', 'normal')
    doc.text(row[0], 20, y + 4.5)
    doc.setFont('helvetica', 'bold')
    doc.text(row[1], W - 20, y + 4.5, { align: 'right' })
    y += 7
  })
  return y
}
