export default function ImpactMeter({ score }) {
  const radius = 60
  const stroke = 10
  const normalizedRadius = radius - stroke / 2
  const circumference = normalizedRadius * 2 * Math.PI
  const progress = (score / 100) * circumference
  const gap = circumference - progress

  const color = score >= 75 ? '#22c55e' : score >= 50 ? '#f97316' : '#ef4444'
  const label = score >= 80 ? 'Excellent' : score >= 65 ? 'Very Good' : score >= 50 ? 'Good' : score >= 35 ? 'Fair' : 'Moderate'

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <svg width={radius * 2} height={radius * 2} viewBox={`0 0 ${radius * 2} ${radius * 2}`}>
          {/* Track */}
          <circle
            cx={radius} cy={radius} r={normalizedRadius}
            fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke}
          />
          {/* Progress */}
          <circle
            cx={radius} cy={radius} r={normalizedRadius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={`${progress} ${gap}`}
            strokeLinecap="round"
            strokeDashoffset={circumference * 0.25}
            style={{ transition: 'stroke-dasharray 1s ease-out', filter: `drop-shadow(0 0 6px ${color}80)` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-display font-bold text-white">{score}</span>
          <span className="text-xs text-gray-400">/100</span>
        </div>
      </div>
      <span className="text-sm font-semibold" style={{ color }}>{label}</span>
      <span className="text-xs text-gray-500">Impact Score</span>
    </div>
  )
}
