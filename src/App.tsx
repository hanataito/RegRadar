import { AlertCircle, ArrowUp, ArrowUpRight, LoaderCircle, Radio, Shield, ShieldCheck } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import fallbackData from './data/radar-data.json'
import DetailDrawer from './components/DetailDrawer'
import Feed from './components/Feed'
import Header from './components/Header'
import KpiStrip from './components/KpiStrip'
import PulseMatrix from './components/PulseMatrix'
import SlaDrawer from './components/SlaDrawer'
import Spillover from './components/Spillover'
import type { Domain, Jurisdiction, Lifecycle, RadarDataset, RadarItem, Severity, Provenance, PulseCell } from './types/radar'
import { DOMAINS, JURISDICTIONS } from './types/radar'
import { calculatePulse } from './utils/scoring'

const initialDataset = fallbackData as RadarDataset
const lifecycles: Lifecycle[] = ['Binding Guideline / Circular', 'Consultation Draft', 'Inspection / Enforcement Signal', 'Best Practice Standard']
const severities: Severity[] = ['Low', 'Elevated', 'High', 'Critical']
const provenances: Provenance[] = ['Official Regulator', 'Verified Regulatory News']

function isRadarItem(value: unknown): value is RadarItem {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  return typeof item.id === 'string' &&
    typeof item.date === 'string' &&
    typeof item.regulator === 'string' &&
    typeof item.title === 'string' &&
    typeof item.summary === 'string' &&
    typeof item.whyItMatters === 'string' &&
    typeof item.sourceUrl === 'string' &&
    JURISDICTIONS.includes(item.jurisdiction as Jurisdiction) &&
    DOMAINS.includes(item.domain as Domain) &&
    lifecycles.includes(item.lifecycle as Lifecycle) &&
    severities.includes(item.severity as Severity) &&
    provenances.includes(item.provenance as Provenance) &&
    Array.isArray(item.functions) && item.functions.every((entry) => typeof entry === 'string') &&
    Array.isArray(item.controls) && item.controls.every((entry) => typeof entry === 'string')
}

function isRadarDataset(value: unknown): value is RadarDataset {
  if (!value || typeof value !== 'object') return false
  const dataset = value as Record<string, unknown>
  return typeof dataset.lastSynced === 'string' &&
    typeof dataset.sourcesChecked === 'number' &&
    Array.isArray(dataset.entries) && dataset.entries.every(isRadarItem)
}

export default function App() {
  const [dataset, setDataset] = useState<RadarDataset>(initialDataset)
  const [query, setQuery] = useState('')
  const [jurisdiction, setJurisdiction] = useState<Jurisdiction | 'ALL'>('ALL')
  const [domain, setDomain] = useState<Domain | 'ALL'>('ALL')
  const [lifecycleFilter, setLifecycleFilter] = useState<Lifecycle | 'ALL'>('ALL')
  const [selectedPulse, setSelectedPulse] = useState<PulseCell | null>(null)
  const [selectedItem, setSelectedItem] = useState<RadarItem | null>(null)
  const [slaOpen, setSlaOpen] = useState(false)
  const [lightMode, setLightMode] = useState(() => localStorage.getItem('regr-radar-theme') === 'light')
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    document.documentElement.dataset.theme = lightMode ? 'light' : 'dark'
    localStorage.setItem('regr-radar-theme', lightMode ? 'light' : 'dark')
  }, [lightMode])

  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        document.querySelector<HTMLInputElement>('[aria-label="Search regulatory updates"]')?.focus()
      }
    }
    window.addEventListener('keydown', focusSearch)
    return () => window.removeEventListener('keydown', focusSearch)
  }, [])

  useEffect(() => {
    let active = true
    fetch(`${import.meta.env.BASE_URL}data/radar-data.json`, { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Radar data request failed (${response.status})`)
        const value: unknown = await response.json()
        if (!isRadarDataset(value)) throw new Error('Radar data did not match the expected format')
        return value
      })
      .then((value) => { if (active) setDataset(value) })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Unable to refresh radar data')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const pulses = useMemo(() => calculatePulse(dataset.entries), [dataset.entries])
  const filteredItems = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase('en-GB')
    return dataset.entries.filter((item) => {
      if (jurisdiction !== 'ALL' && item.jurisdiction !== jurisdiction) return false
      if (domain !== 'ALL' && item.domain !== domain) return false
      if (!needle) return true
      const searchable = [item.title, item.summary, item.whyItMatters, item.regulator, item.jurisdiction, item.domain, ...item.controls, ...item.functions].join(' ').toLocaleLowerCase('en-GB')
      return searchable.includes(needle)
    })
  }, [dataset.entries, domain, jurisdiction, query])

  const closeSla = useCallback(() => setSlaOpen(false), [])
  const closeDetail = useCallback(() => setSelectedItem(null), [])

  const choosePulse = (cell: PulseCell) => {
    setSelectedPulse(cell)
    setJurisdiction(cell.jurisdiction)
    setDomain(cell.domain)
  }
  const showInspections = () => {
    setQuery('')
    setLifecycleFilter('Inspection / Enforcement Signal')
    document.getElementById('updates')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const exploreMatchingUpdates = () => document.getElementById('updates')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <div className="app-shell">
      <Header
        lastSynced={dataset.lastSynced}
        query={query}
        jurisdiction={jurisdiction}
        domain={domain}
        isLight={lightMode}
        onQueryChange={setQuery}
        onJurisdictionChange={(value) => { setJurisdiction(value); setSelectedPulse(null) }}
        onDomainChange={(value) => { setDomain(value); setSelectedPulse(null) }}
        onThemeToggle={() => setLightMode((value) => !value)}
      />
      <main className="dashboard">
        {loadError && <div className="data-notice" role="status"><AlertCircle size={15} /><span>Showing the built-in dataset; the latest data file could not be loaded ({loadError}).</span></div>}
        <div className="dashboard-intro">
          <div>
            <div className="intro-overline"><span>RISK &amp; COMPLIANCE OFFICE</span><i /> {loading ? <><LoaderCircle size={12} className="spin" /> REFRESHING INTELLIGENCE</> : 'REGIONAL MONITORING BRIEF'}</div>
            <h1>Regulatory <span>radar.</span></h1>
            <p>Prioritised signals shaping insurance risk across Asia-Pacific.</p>
          </div>
          <button className="sla-button" onClick={() => setSlaOpen(true)}><ShieldCheck size={16} /><span>Supervisory quick reference</span><ArrowUpRight size={14} /></button>
        </div>
        <KpiStrip items={dataset.entries} onInspectionsClick={showInspections} />
        <div className="section-rule"><span>MARKET MONITOR</span><i /><span>REGULATORY LANDSCAPE</span></div>
        <PulseMatrix cells={pulses} selected={selectedPulse} onSelect={choosePulse} onExplore={exploreMatchingUpdates} />
        <Spillover items={dataset.entries} onItemSelect={setSelectedItem} />
        <Feed items={filteredItems} lifecycleFilter={lifecycleFilter} onLifecycleFilterChange={setLifecycleFilter} onItemSelect={setSelectedItem} />
        <footer className="app-footer">
          <span className="footer-brand"><span className="footer-mark"><Radio size={13} /></span>REGRADAR <i /> EXECUTIVE INTELLIGENCE</span>
          <span><Shield size={13} /> For monitoring only · Verify regulatory applicability with primary sources</span>
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>BACK TO TOP <ArrowUp size={12} /></button>
        </footer>
      </main>
      <DetailDrawer item={selectedItem} onClose={closeDetail} />
      <SlaDrawer open={slaOpen} onClose={closeSla} />
    </div>
  )
}
