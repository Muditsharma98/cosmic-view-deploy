import { useState } from 'react'
import { Monitor, Edit2, Check, X } from 'lucide-react'

export default function Header({ companyName, onCompanyNameChange }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(companyName)

  function save() {
    onCompanyNameChange(draft)
    setEditing(false)
  }

  function cancel() {
    setDraft(companyName)
    setEditing(false)
  }

  return (
    <header className="sticky top-0 z-50 glass-dark border-b border-white/8 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center shadow-lg shadow-brand-900/40">
            <Monitor size={16} className="text-white" />
          </div>
          {editing ? (
            <div className="flex items-center gap-2">
              <input
                className="bg-gray-800 border border-brand-500/50 rounded-lg px-3 py-1 text-white text-sm font-display font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500/50 w-64"
                value={draft}
                onChange={e => setDraft(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') cancel() }}
                autoFocus
              />
              <button onClick={save} className="text-green-400 hover:text-green-300 p-1"><Check size={14} /></button>
              <button onClick={cancel} className="text-gray-400 hover:text-gray-300 p-1"><X size={14} /></button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="font-display font-semibold text-white text-sm">{companyName}</span>
              <button
                onClick={() => { setDraft(companyName); setEditing(true) }}
                className="text-gray-500 hover:text-gray-300 p-1 transition-colors"
              >
                <Edit2 size={11} />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="badge bg-green-500/15 text-green-400 border border-green-500/20">
            <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse-slow" />
            LED Intelligence Engine Active
          </span>
        </div>
      </div>
    </header>
  )
}
