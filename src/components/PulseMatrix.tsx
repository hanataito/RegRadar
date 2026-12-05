import { ArrowUpRight, Info } from 'lucide-react'
import type { Domain, PulseCell } from '../types/radar'
import { CORE_JURISDICTIONS } from '../utils/scoring'

interface PulseMatrixProps {
  cells: PulseCell[]
  selected: PulseCell | null
  onSelect: (cell: PulseCell) => void
  onExplore: () => void
}

const domainShort: Record<Domain, string> = {
  Cybersecurity: 'Cyber',
  Data: 'Data',
  AI: 'AI',
  AML: 'AML',
}

export default function PulseMatrix({ cells, selected, onSelect, onExplore }: PulseMatrixProps) {
  const domains = ['Cybersecurity', 'Data', 'AI', 'AML'] as const
  return (
    <section className="panel pulse-panel">
      <div className="section-heading">
        <div>
          <div className="eyebrow"><span className="eyebrow-dot" /> LIVE SUPERVISORY SIGNALS</div>
          <h2>Regulatory pulse check</h2>
        </div>
        <span className="section-index">01 / MARKET × RISK DOMAIN</span>
      </div>
      <div className="pulse-content">
        <div className="matrix-wrap">
          <div className="matrix" role="grid" aria-label="Regulatory intensity by jurisdiction and domain">
            <div className="matrix-corner">MARKET</div>
            {domains.map((domain) => <div key={domain} className="matrix-head" title={domain}>{domainShort[domain]}</div>)}
            {CORE_JURISDICTIONS.map((market) => (
              <div className="matrix-row" key={market} role="row">
                <div className="matrix-market">{market}</div>
                {domains.map((domain) => {
                  const cell = cells.find((candidate) => candidate.jurisdiction === market && candidate.domain === domain)
                  if (!cell) return null
                  const active = selected?.jurisdiction === market && selected.domain === domain
                  return (
                    <button
                      key={domain}
                      role="gridcell"
                      aria-label={`${market} ${domain}: ${cell.intensity}, ${cell.updates} signals. View executive summary`}
                      aria-pressed={active}
                      title={`${cell.intensity} · ${cell.updates} signals`}
                      className={`heat-cell heat-${cell.intensity.toLowerCase()} ${active ? 'active' : ''}`}
                      onClick={() => onSelect(cell)}
                    >
                      <span className="heat-score">{cell.score}</span>
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
          <div className="matrix-legend">
            {['Low', 'Elevated', 'High', 'Critical'].map((level) => <span key={level}><i className={`legend-swatch heat-${level.toLowerCase()}`} />{level === 'Critical' ? 'Critical focus' : level}</span>)}
          </div>
        </div>
        <aside className="pulse-summary" aria-live="polite">
          {selected ? (
            <>
              <div className="summary-topline"><span className={`intensity-tag heat-${selected.intensity.toLowerCase()}`}>{selected.intensity} focus</span><span>{selected.updates} signals · 180d</span></div>
              <h3>{selected.jurisdiction} <span>/</span> {selected.domain}</h3>
              <p>{selected.summary}</p>
              <div className="summary-stats">
                <div><strong>{selected.updates}</strong><span>RECENT SIGNALS</span></div>
                <div><strong>{selected.inspectionSignals}</strong><span>INSPECTION FLAGS</span></div>
              </div>
              <button className="text-action" onClick={onExplore}>Explore matching updates <ArrowUpRight size={14} /></button>
            </>
          ) : (
            <>
              <div className="summary-topline"><span className="subtle-tag"><Info size={13} /> EXECUTIVE READOUT</span><span>SELECT A CELL</span></div>
              <h3>Where attention is building</h3>
              <p>Select any market and domain to see the activity behind its pulse score, then explore the related updates below.</p>
              <div className="summary-stats"><div><strong>{cells.filter((cell) => cell.intensity === 'High' || cell.intensity === 'Critical').length}</strong><span>HIGH-FOCUS CELLS</span></div><div><strong>{cells.reduce((sum, cell) => sum + cell.updates, 0)}</strong><span>MARKET SIGNALS</span></div></div>
            </>
          )}
        </aside>
      </div>
      <div className="pulse-footnote">Intensity is a directional score from update recency, lifecycle and inspection signals — not a legal risk rating. <span>VISUALISATION · 5 MARKETS · 4 DOMAINS</span></div>
    </section>
  )
}
