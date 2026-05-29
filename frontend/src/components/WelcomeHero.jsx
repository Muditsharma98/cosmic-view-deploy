import { Monitor, MapPin, Zap, FileText, ChevronRight, Star } from 'lucide-react'

const features = [
  { icon: MapPin, title: 'Smart Location Analysis', desc: 'Enter any address — we pull satellite imagery and street-level data automatically.' },
  { icon: Zap, title: 'Precision LED Calculations', desc: 'Pixel pitch, screen size, viewing angles, and brightness — all calculated per industry standards.' },
  { icon: Monitor, title: 'Visual Site Preview', desc: 'Interactive map with satellite overlay shows exactly where the billboard will go.' },
  { icon: FileText, title: 'Client Proposal PDF', desc: 'One-click professional proposal with full specs ready to share with your client.' },
]

export default function WelcomeHero({ onStart }) {
  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <div className="text-center py-16 px-4">
        <div className="inline-flex items-center gap-2 badge bg-brand-600/20 text-brand-300 border border-brand-500/20 mb-6">
          <Star size={12} className="text-brand-400" />
          Billboard Intelligence Platform
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold text-white leading-tight mb-4">
          Win Every LED Billboard
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-accent-400">
            Proposal with Precision
          </span>
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
          Enter a client's location, get satellite imagery, and receive a complete LED screen
          recommendation — pixel pitch, size, brightness, and a professional PDF proposal — in seconds.
        </p>
        <button onClick={onStart} className="btn-primary text-base px-8 py-4 flex items-center gap-2 mx-auto group">
          Start Site Analysis
          <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Features grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-16">
        {features.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="card group hover:border-brand-500/30 transition-all duration-300">
            <div className="w-10 h-10 bg-brand-600/20 rounded-xl flex items-center justify-center mb-4 group-hover:bg-brand-600/30 transition-colors">
              <Icon size={20} className="text-brand-400" />
            </div>
            <h3 className="font-semibold text-white mb-2 text-sm">{title}</h3>
            <p className="text-gray-400 text-xs leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      {/* Stats bar */}
      <div className="glass rounded-2xl p-6 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center mb-8">
        {[
          { val: 'P1.5–P20', label: 'Pitch Range Covered' },
          { val: '50+', label: 'Site Parameters' },
          { val: '4-Page', label: 'Client PDF Report' },
          { val: '100%', label: 'Free to Use' },
        ].map(s => (
          <div key={s.label}>
            <div className="text-2xl font-display font-bold text-white mb-1">{s.val}</div>
            <div className="text-xs text-gray-400">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
