import { useState } from 'react'
import Header from './components/Header.jsx'
import LocationSearch from './components/LocationSearch.jsx'
import SiteParamsForm from './components/SiteParamsForm.jsx'
import ResultsDashboard from './components/ResultsDashboard.jsx'
import WelcomeHero from './components/WelcomeHero.jsx'
import { generateFullRecommendation } from './utils/ledCalculator.js'

export default function App() {
  const [step, setStep] = useState('welcome') // welcome | search | params | results
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [siteParams, setSiteParams] = useState(null)
  const [recommendation, setRecommendation] = useState(null)
  const [companyName, setCompanyName] = useState('CosmicView LED Solutions')

  function handleLocationSelected(loc) {
    setSelectedLocation(loc)
    setStep('params')
  }

  function handleParamsSubmit(params) {
    setSiteParams(params)
    const rec = generateFullRecommendation(params)
    setRecommendation(rec)
    setStep('results')
  }

  function handleReset() {
    setStep('search')
    setSelectedLocation(null)
    setSiteParams(null)
    setRecommendation(null)
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header companyName={companyName} onCompanyNameChange={setCompanyName} />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        {step === 'welcome' && (
          <WelcomeHero onStart={() => setStep('search')} />
        )}

        {step === 'search' && (
          <LocationSearch
            onLocationSelected={handleLocationSelected}
            onBack={() => setStep('welcome')}
          />
        )}

        {step === 'params' && selectedLocation && (
          <SiteParamsForm
            location={selectedLocation}
            onSubmit={handleParamsSubmit}
            onBack={() => setStep('search')}
          />
        )}

        {step === 'results' && recommendation && (
          <ResultsDashboard
            location={selectedLocation}
            siteParams={siteParams}
            recommendation={recommendation}
            companyName={companyName}
            onReset={handleReset}
          />
        )}
      </main>
    </div>
  )
}
