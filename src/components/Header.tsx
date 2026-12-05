import { Activity, Moon, Search, Sun } from 'lucide-react'
import type { Domain, Jurisdiction } from '../types/radar'
import { DOMAINS, JURISDICTIONS } from '../types/radar'

interface HeaderProps {
  lastSynced: string
  query: string
  jurisdiction: Jurisdiction | 'ALL'
  domain: Domain | 'ALL'
  isLight: boolean
  onQueryChange: (value: string) => void
  onJurisdictionChange: (value: Jurisdiction | 'ALL') => void
  onDomainChange: (value: Domain | 'ALL') => void
  onThemeToggle: () => void
}

function syncLabel(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Awaiting first sync'
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
    timeZoneName: 'short',
  }).format(date)
}

export default function Header(props: HeaderProps) {
  return (
    <header className="top-shell">
      <div className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark"><Activity size={19} strokeWidth={2.2} /></div>
          <div>
            <div className="brand-name">REG<span>RADAR</span></div>
            <div className="brand-caption">INSURANCE REGULATORY INTELLIGENCE</div>
          </div>
        </div>
        <div className="topbar-right">
          <div className="sync-status"><span className="live-dot" /> LAST SYNCED <b>{syncLabel(props.lastSynced)}</b></div>
          <button className="icon-button theme-toggle" onClick={props.onThemeToggle} aria-label={`Switch to ${props.isLight ? 'dark' : 'light'} mode`}>
            {props.isLight ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        </div>
      </div>
      <div className="command-row">
        <div className="searchbox">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={props.query}
            onChange={(event) => props.onQueryChange(event.target.value)}
            placeholder="Search signals, regulators, controls..."
            aria-label="Search regulatory updates"
          />
          <kbd>⌘ K</kbd>
        </div>
        <div className="filter-groups">
          <div className="filter-group" aria-label="Filter by jurisdiction">
            <span className="filter-label">MARKET</span>
            <button className={`filter-pill ${props.jurisdiction === 'ALL' ? 'selected' : ''}`} onClick={() => props.onJurisdictionChange('ALL')}>All</button>
            {JURISDICTIONS.map((value) => (
              <button key={value} className={`filter-pill ${props.jurisdiction === value ? 'selected' : ''}`} onClick={() => props.onJurisdictionChange(value)}>
                {value === 'GLOBAL' ? 'Global' : value}
              </button>
            ))}
          </div>
          <div className="filter-group" aria-label="Filter by risk domain">
            <span className="filter-label">DOMAIN</span>
            <button className={`filter-pill ${props.domain === 'ALL' ? 'selected' : ''}`} onClick={() => props.onDomainChange('ALL')}>All</button>
            {DOMAINS.map((value) => (
              <button key={value} className={`filter-pill ${props.domain === value ? 'selected' : ''}`} onClick={() => props.onDomainChange(value)}>{value}</button>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}
