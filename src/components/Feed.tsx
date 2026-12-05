import { ArrowDownUp, ArrowUpRight, Grid2X2, List, SlidersHorizontal } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Lifecycle, Provenance, RadarItem } from '../types/radar'

interface FeedProps {
  items: RadarItem[]
  lifecycleFilter: Lifecycle | 'ALL'
  onLifecycleFilterChange: (value: Lifecycle | 'ALL') => void
  onItemSelect: (item: RadarItem) => void
}

const lifecycleOptions: Lifecycle[] = [
  'Binding Guideline / Circular',
  'Consultation Draft',
  'Inspection / Enforcement Signal',
  'Best Practice Standard',
]
const provenanceOptions: Provenance[] = ['Official Regulator', 'Verified Regulatory News']

function displayDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date)
}

function ItemBadges({ item }: { item: RadarItem }) {
  return (
    <div className="badge-row">
      <span className={`domain-badge domain-${item.domain.toLowerCase()}`}>{item.domain}</span>
      <span className={`lifecycle-badge life-${item.lifecycle.startsWith('Binding') ? 'binding' : item.lifecycle.startsWith('Consultation') ? 'consultation' : item.lifecycle.startsWith('Inspection') ? 'inspection' : 'standard'}`}>{item.lifecycle}</span>
    </div>
  )
}

function SourceMark({ provenance }: { provenance: Provenance }) {
  return <span className={`source-mark ${provenance === 'Official Regulator' ? 'official' : 'news'}`}><i />{provenance}</span>
}

export default function Feed({ items, lifecycleFilter, onLifecycleFilterChange, onItemSelect }: FeedProps) {
  const [provenance, setProvenance] = useState<Provenance | 'ALL'>('ALL')
  const [view, setView] = useState<'cards' | 'table'>('cards')
  const [newestFirst, setNewestFirst] = useState(true)
  const visibleItems = useMemo(() => [...items]
    .filter((item) => lifecycleFilter === 'ALL' || item.lifecycle === lifecycleFilter)
    .filter((item) => provenance === 'ALL' || item.provenance === provenance)
    .sort((a, b) => newestFirst ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)), [items, lifecycleFilter, provenance, newestFirst])

  return (
    <section className="panel feed-panel" id="updates">
      <div className="feed-header">
        <div className="section-heading feed-title-row">
          <div>
            <div className="eyebrow"><span className="eyebrow-dot" /> REGULATORY INTELLIGENCE</div>
            <h2>Ongoing updates <span className="result-count">{visibleItems.length.toString().padStart(2, '0')} SIGNALS</span></h2>
          </div>
        </div>
        <div className="feed-toolbar">
          <label className="select-wrap"><SlidersHorizontal size={14} /><select value={lifecycleFilter} onChange={(event) => onLifecycleFilterChange(event.target.value as Lifecycle | 'ALL')} aria-label="Filter by lifecycle status">
            <option value="ALL">All lifecycle stages</option>{lifecycleOptions.map((option) => <option key={option}>{option}</option>)}
          </select></label>
          <label className="select-wrap provenance-select"><select value={provenance} onChange={(event) => setProvenance(event.target.value as Provenance | 'ALL')} aria-label="Filter by source provenance">
            <option value="ALL">All source types</option>{provenanceOptions.map((option) => <option key={option}>{option}</option>)}
          </select></label>
          <button className="icon-button sort-button" onClick={() => setNewestFirst((value) => !value)} aria-label={`Sort ${newestFirst ? 'oldest' : 'newest'} first`} title={`Sort ${newestFirst ? 'oldest' : 'newest'} first`}><ArrowDownUp size={15} /></button>
          <div className="view-switch" aria-label="Feed view">
            <button className={view === 'cards' ? 'active' : ''} onClick={() => setView('cards')} aria-label="Card view"><Grid2X2 size={15} /></button>
            <button className={view === 'table' ? 'active' : ''} onClick={() => setView('table')} aria-label="Table view"><List size={16} /></button>
          </div>
        </div>
      </div>
      {visibleItems.length ? view === 'cards' ? (
        <div className="signal-list">
          {visibleItems.map((item) => (
            <button key={item.id} className="signal-card" onClick={() => onItemSelect(item)}>
              <div className="signal-date"><strong>{displayDate(item.date)}</strong><span className={item.jurisdiction === 'GLOBAL' ? 'market-global' : ''}>{item.jurisdiction === 'GLOBAL' ? 'BENCHMARK' : item.jurisdiction}</span></div>
              <div className="signal-main">
                <div className="signal-meta"><span className="regulator-code">{item.regulator}</span><ItemBadges item={item} /></div>
                <h3>{item.title}</h3>
                <p className="signal-summary"><b>SO WHAT</b>{item.summary}</p>
                <div className="signal-source"><SourceMark provenance={item.provenance} />{item.effectiveDate && <span className="effective-date">EFFECTIVE {displayDate(item.effectiveDate)}</span>}</div>
              </div>
              <span className={`severity-indicator severity-${item.severity.toLowerCase()}`} title={`${item.severity} executive severity`} />
              <ArrowUpRight size={16} className="signal-arrow" />
            </button>
          ))}
        </div>
      ) : (
        <div className="table-scroll"><table className="signal-table">
          <thead><tr><th>Date</th><th>Market</th><th>Update</th><th>Domain / stage</th><th>Severity</th><th>Source</th></tr></thead>
          <tbody>{visibleItems.map((item) => <tr key={item.id} onClick={() => onItemSelect(item)} tabIndex={0} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') onItemSelect(item) }}>
            <td>{displayDate(item.date)}</td><td><span className="table-market">{item.jurisdiction}</span><span className="table-regulator">{item.regulator}</span></td>
            <td><strong>{item.title}</strong><small>{item.summary}</small></td>
            <td><ItemBadges item={item} /></td><td><span className={`table-severity severity-${item.severity.toLowerCase()}`}><i />{item.severity}</span></td><td><SourceMark provenance={item.provenance} /></td>
          </tr>)}</tbody>
        </table></div>
      ) : (
        <div className="empty-state"><div className="empty-icon"><SlidersHorizontal size={18} /></div><h3>No matching updates</h3><p>Try clearing a search or widening your jurisdiction and domain filters.</p></div>
      )}
      <div className="feed-footer"><span>Showing {visibleItems.length} of {items.length} prioritised signals</span><span>Sources are linked to original publications · Always verify local applicability</span></div>
    </section>
  )
}
