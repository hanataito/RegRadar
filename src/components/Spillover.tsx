import { ChevronDown, Globe2, MoveUpRight } from 'lucide-react'
import { useState } from 'react'
import type { RadarItem } from '../types/radar'

interface SpilloverProps {
  items: RadarItem[]
  onItemSelect: (item: RadarItem) => void
}

export default function Spillover({ items, onItemSelect }: SpilloverProps) {
  const [expanded, setExpanded] = useState(true)
  const benchmarks = items.filter((item) => item.jurisdiction === 'GLOBAL')
  return (
    <section className={`panel spillover-panel ${expanded ? 'expanded' : ''}`}>
      <button className="spillover-heading" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded}>
        <span className="spillover-title"><span className="globe-icon"><Globe2 size={17} /></span><span><b>Global spillover &amp; standards</b><small>INFLUENCE LAYER · EU / US / INTERNATIONAL</small></span></span>
        <span className="spillover-controls"><span className="benchmark-count">{benchmarks.length} BENCHMARKS</span><ChevronDown size={17} className="collapse-icon" /></span>
      </button>
      {expanded && <div className="spillover-list">
        {benchmarks.map((item) => (
          <button key={item.id} className="spillover-item" onClick={() => onItemSelect(item)}>
            <span className="spillover-marker" />
            <span className="spillover-item-main"><strong>{item.regulator}</strong><span>{item.title}</span></span>
            <span className="market-tags">{(item.benchmarkMarkets ?? []).slice(0, 3).map((market) => <i key={market}>{market}</i>)}{(item.benchmarkMarkets?.length ?? 0) > 3 && <i>+{(item.benchmarkMarkets?.length ?? 0) - 3}</i>}</span>
            <MoveUpRight size={14} className="spillover-arrow" />
          </button>
        ))}
      </div>}
    </section>
  )
}
