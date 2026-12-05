import { ArrowUpRight, CalendarDays, Check, X } from 'lucide-react'
import { useEffect } from 'react'
import type { RadarItem } from '../types/radar'

interface DetailDrawerProps {
  item: RadarItem | null
  onClose: () => void
}

function readableDate(value?: string): string {
  if (!value) return 'Not specified'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date)
}

export default function DetailDrawer({ item, onClose }: DetailDrawerProps) {
  useEffect(() => {
    if (!item) return
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [item, onClose])

  if (!item) return null
  return (
    <div className="drawer-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <aside className="detail-drawer" role="dialog" aria-modal="true" aria-labelledby="detail-title">
        <div className="drawer-top"><span className="drawer-kicker">REGULATORY SIGNAL / {item.id.toUpperCase()}</span><button className="icon-button drawer-close" onClick={onClose} aria-label="Close detail panel"><X size={18} /></button></div>
        <div className="drawer-content">
          <div className="drawer-meta"><span className="table-market">{item.jurisdiction}</span><span className="regulator-code">{item.regulator}</span><span className={`severity-pill severity-${item.severity.toLowerCase()}`}><i />{item.severity} severity</span></div>
          <span className={`domain-badge domain-${item.domain.toLowerCase()}`}>{item.domain}</span>
          <h2 id="detail-title">{item.title}</h2>
          <span className="lifecycle-badge drawer-lifecycle">{item.lifecycle}</span>
          <div className="drawer-callout"><span>EXECUTIVE TAKEAWAY</span><p>{item.whyItMatters}</p></div>
          <div className="drawer-section"><h3>Regulatory context</h3><p>{item.summary}</p></div>
          <div className="drawer-section"><h3>Key dates</h3><div className="date-detail"><CalendarDays size={15} /><span>Published / observed</span><b>{readableDate(item.date)}</b></div><div className="date-detail"><CalendarDays size={15} /><span>Effective / deadline</span><b>{readableDate(item.effectiveDate)}</b></div></div>
          <div className="drawer-section"><h3>Impacted functions</h3><div className="function-list">{item.functions.map((name) => <span key={name}><Check size={13} />{name}</span>)}</div></div>
          <div className="drawer-section"><h3>Mapped frameworks &amp; controls</h3><div className="control-list">{item.controls.map((control) => <span key={control}>{control}</span>)}</div></div>
          <div className="drawer-section"><h3>Source provenance</h3><p className="drawer-provenance">{item.provenance} · {item.regulator}</p><a className="source-link" href={item.sourceUrl} target="_blank" rel="noreferrer">Open original source <ArrowUpRight size={15} /></a></div>
          <p className="drawer-disclaimer">Analytical summary for monitoring purposes only. Consult the regulator’s original publication and qualified counsel for authoritative interpretation.</p>
        </div>
      </aside>
    </div>
  )
}
