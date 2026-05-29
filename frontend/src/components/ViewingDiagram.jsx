/**
 * SVG-based top-down viewing angle diagram
 */
export default function ViewingDiagram({ recommendation, siteParams }) {
  const { viewingAngles, viewingDistances, screenSize, pixelPitch } = recommendation

  const canvasW = 700
  const canvasH = 380
  const screenX = 80
  const screenY = canvasH / 2

  // Scale: pixels per metre
  const maxDist = Math.min(viewingDistances.optimal * 1.5, 120)
  const scale = (canvasW - 120) / maxDist

  const screenPxH = screenSize.height * scale * 4 // exaggerate for visibility
  const halfAngleRad = (viewingAngles.horizontalFOV / 2) * Math.PI / 180
  const optHalfRad = 30 * Math.PI / 180

  const coverageEndX = screenX + viewingAngles.coverageWidthM / 2 * 0 // not used directly
  const farX = screenX + maxDist * scale

  // Coverage cone points
  const topFar = { x: farX, y: screenY - Math.tan(halfAngleRad) * (farX - screenX) }
  const botFar = { x: farX, y: screenY + Math.tan(halfAngleRad) * (farX - screenX) }
  const optTop = { x: farX, y: screenY - Math.tan(optHalfRad) * (farX - screenX) }
  const optBot = { x: farX, y: screenY + Math.tan(optHalfRad) * (farX - screenX) }

  const minX = screenX + viewingDistances.minimum * scale
  const optX = screenX + viewingDistances.optimal * scale

  return (
    <div className="space-y-4">
      <div className="card">
        <h3 className="section-title mb-1">Top-Down Viewing Zone Diagram</h3>
        <p className="text-gray-400 text-xs mb-4">Bird's-eye view of visibility coverage from the billboard location</p>

        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${canvasW} ${canvasH}`}
            className="w-full rounded-xl bg-gray-900/60"
            style={{ minWidth: 500, maxHeight: 380 }}
          >
            {/* Outer cone (full coverage) */}
            <polygon
              points={`${screenX},${screenY} ${topFar.x},${topFar.y} ${botFar.x},${botFar.y}`}
              fill="rgba(74,94,255,0.08)" stroke="rgba(74,94,255,0.3)" strokeWidth="1"
            />

            {/* Optimal quality zone */}
            <polygon
              points={`${screenX},${screenY} ${optTop.x},${optTop.y} ${optBot.x},${optBot.y}`}
              fill="rgba(34,197,94,0.12)" stroke="rgba(34,197,94,0.4)" strokeWidth="1.5" strokeDasharray="4 3"
            />

            {/* Horizon lines */}
            <line x1={screenX} y1={topFar.y} x2={farX} y2={topFar.y} stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
            <line x1={screenX} y1={botFar.y} x2={farX} y2={botFar.y} stroke="rgba(255,255,255,0.04)" strokeWidth="1" />

            {/* Centre axis */}
            <line x1={screenX} y1={screenY} x2={farX + 10} y2={screenY}
              stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="6 4" />

            {/* Screen rectangle */}
            <rect
              x={screenX - 6} y={screenY - screenPxH / 2}
              width={6} height={screenPxH}
              fill="#4a5eff" rx={2}
              style={{ filter: 'drop-shadow(0 0 8px rgba(74,94,255,0.8))' }}
            />
            <text x={screenX - 10} y={screenY} textAnchor="end" fill="#4a5eff" fontSize="11" fontFamily="Inter">
              LED
            </text>
            <text x={screenX - 10} y={screenY + 13} textAnchor="end" fill="#6b7280" fontSize="9" fontFamily="Inter">
              {screenSize.width}×{screenSize.height}m
            </text>

            {/* Min distance marker */}
            {minX < farX && (
              <>
                <line x1={minX} y1="20" x2={minX} y2={canvasH - 20}
                  stroke="rgba(239,68,68,0.6)" strokeWidth="1" strokeDasharray="4 3" />
                <text x={minX + 4} y={30} fill="#ef4444" fontSize="9" fontFamily="Inter">Min</text>
                <text x={minX + 4} y={41} fill="#ef4444" fontSize="9" fontFamily="Inter">{viewingDistances.minimum}m</text>
              </>
            )}

            {/* Optimal distance marker */}
            {optX < farX && (
              <>
                <line x1={optX} y1="20" x2={optX} y2={canvasH - 20}
                  stroke="rgba(34,197,94,0.6)" strokeWidth="1.5" strokeDasharray="5 3" />
                <text x={optX + 4} y={30} fill="#22c55e" fontSize="9" fontFamily="Inter">Optimal</text>
                <text x={optX + 4} y={41} fill="#22c55e" fontSize="9" fontFamily="Inter">{viewingDistances.optimal}m</text>
              </>
            )}

            {/* Angle labels */}
            <text x={farX - 5} y={topFar.y - 6} textAnchor="end" fill="rgba(74,94,255,0.7)" fontSize="9" fontFamily="Inter">
              Max coverage ({viewingAngles.horizontalFOV}° FOV)
            </text>
            <text x={farX - 5} y={optTop.y - 6} textAnchor="end" fill="rgba(34,197,94,0.8)" fontSize="9" fontFamily="Inter">
              Optimal zone (±30°)
            </text>

            {/* Scale bar */}
            <g transform={`translate(${screenX}, ${canvasH - 18})`}>
              <line x1={0} y1={0} x2={50 * scale} y2={0} stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
              <line x1={0} y1={-4} x2={0} y2={4} stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
              <line x1={50 * scale} y1={-4} x2={50 * scale} y2={4} stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
              <text x={25 * scale} y={-6} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="8" fontFamily="Inter">50m</text>
            </g>

            {/* Legend */}
            <g transform={`translate(${canvasW - 160}, 20)`}>
              <rect x={0} y={0} width={150} height={64} rx={6} fill="rgba(0,0,0,0.4)" />
              <rect x={8} y={10} width={12} height={8} rx={1} fill="rgba(74,94,255,0.5)" />
              <text x={24} y={18} fill="rgba(255,255,255,0.6)" fontSize="8.5" fontFamily="Inter">Full coverage zone</text>
              <rect x={8} y={26} width={12} height={8} rx={1} fill="rgba(34,197,94,0.5)" />
              <text x={24} y={34} fill="rgba(255,255,255,0.6)" fontSize="8.5" fontFamily="Inter">Optimal quality zone</text>
              <line x1={8} y1={46} x2={20} y2={46} stroke="#ef4444" strokeWidth="1.5" strokeDasharray="3 2" />
              <text x={24} y={49} fill="rgba(255,255,255,0.6)" fontSize="8.5" fontFamily="Inter">Min viewing distance</text>
              <line x1={8} y1={57} x2={20} y2={57} stroke="#22c55e" strokeWidth="1.5" strokeDasharray="4 2" />
              <text x={24} y={60} fill="rgba(255,255,255,0.6)" fontSize="8.5" fontFamily="Inter">Optimal distance</text>
            </g>
          </svg>
        </div>
      </div>

      {/* Angle stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: 'Horizontal FOV', value: `${viewingAngles.horizontalFOV}°`, desc: 'Total visibility arc' },
          { label: 'Vertical FOV', value: `${viewingAngles.verticalFOV}°`, desc: 'Vertical visibility' },
          { label: 'Down-Tilt', value: `${viewingAngles.recommendedTiltDeg}°`, desc: 'Recommended screen tilt' },
          { label: 'Street Coverage', value: `${viewingAngles.coverageWidthM}m`, desc: 'Road width reached' },
          { label: 'Optimal Zone', value: `${viewingAngles.optimalZoneWidthM}m`, desc: 'Best quality width' },
        ].map(s => (
          <div key={s.label} className="stat-card text-center items-center">
            <span className="text-xs text-gray-400">{s.label}</span>
            <span className="text-lg font-bold text-white font-display">{s.value}</span>
            <span className="text-xs text-gray-500">{s.desc}</span>
          </div>
        ))}
      </div>

      {/* Pitch visual */}
      <div className="card">
        <h3 className="section-title mb-3">Pixel Pitch Visual Reference</h3>
        <div className="grid sm:grid-cols-2 gap-6">
          <div>
            <p className="text-gray-400 text-xs mb-3">Pixel grid at {pixelPitch.label} pitch (exaggerated for illustration)</p>
            <div className="bg-black rounded-xl overflow-hidden" style={{ width: 200, height: 120 }}>
              <svg width={200} height={120} viewBox="0 0 200 120">
                <rect width={200} height={120} fill="#111" />
                {Array.from({ length: Math.floor(200 / (pixelPitch.pitch * 4)) }, (_, c) =>
                  Array.from({ length: Math.floor(120 / (pixelPitch.pitch * 4)) }, (_, r) => {
                    const x = c * pixelPitch.pitch * 4 + 2
                    const y = r * pixelPitch.pitch * 4 + 2
                    const size = pixelPitch.pitch * 3
                    return (
                      <rect key={`${c}-${r}`} x={x} y={y} width={size} height={size}
                        rx={size * 0.2}
                        fill={`hsl(${(c * 30 + r * 50) % 360},70%,55%)`}
                        opacity={0.85}
                      />
                    )
                  })
                )}
              </svg>
            </div>
            <p className="text-xs text-gray-500 mt-2">Each coloured square = 1 LED pixel</p>
          </div>
          <div className="flex flex-col gap-2 justify-center">
            <div className="stat-card">
              <span className="text-xs text-gray-400">Pixel Pitch</span>
              <span className="text-xl font-bold text-white font-display">{pixelPitch.pitch}mm</span>
              <span className="text-xs text-gray-500">Centre-to-centre LED distance</span>
            </div>
            <div className="stat-card">
              <span className="text-xs text-gray-400">Pixels per metre²</span>
              <span className="text-xl font-bold text-white font-display">
                {Math.round(1000000 / (pixelPitch.pitch * pixelPitch.pitch)).toLocaleString()}
              </span>
              <span className="text-xs text-gray-500">LED density</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
