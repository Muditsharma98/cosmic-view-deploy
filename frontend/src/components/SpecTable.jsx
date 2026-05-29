export default function SpecTable({ title, rows }) {
  return (
    <div className="card overflow-hidden p-0">
      <div className="bg-brand-700/40 px-4 py-2.5 border-b border-white/8">
        <span className="font-semibold text-white text-sm">{title}</span>
      </div>
      <div className="divide-y divide-white/5">
        {rows.map(([label, value], i) => (
          <div key={i} className={`flex justify-between items-center px-4 py-2.5 ${i % 2 === 0 ? 'bg-white/2' : ''}`}>
            <span className="text-gray-400 text-sm">{label}</span>
            <span className="text-white font-semibold text-sm">{value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
