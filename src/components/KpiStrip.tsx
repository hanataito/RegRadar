import { AlertTriangle, ArrowUpRight, CalendarClock, ScanEye } from 'lucide-react'
import type { RadarItem } from '../types/radar'
import { isWithinDays } from '../utils/scoring'

interface KpiStripProps {
  items: RadarItem[]
  onInspectionsClick: () => void
}

export default function KpiStrip({ items, onInspectionsClick }: KpiStripProps) {
  const now = new Date()
  const active = items.filter((item) => {
    const age = (now.getTime() - new Date(item.date).getTime()) / 86_400_000
    return age >= 0 && age <= 30
  }).length
  const bindingHigh = items.filter((item) => item.severity === 'High' || item.severity === 'Critical')
    .filter((item) => item.lifecycle === 'Binding Guideline / Circular').length
  const inspections = items.filter((item) => item.lifecycle === 'Inspection / Enforcement Signal').length
  const deadlines = items.filter((item) => item.effectiveDate && isWithinDays(item.effectiveDate, 90)).length
  const cards = [
    { label: 'ACTIVE REGULATORY ALERTS', note: 'LAST 30 DAYS', value: active, icon: <ArrowUpRight size={17} />, tone: 'blue' },
    { label: 'HIGH-SEVERITY / BINDING', note: 'RULES ISSUED', value: bindingHigh, icon: <AlertTriangle size={17} />, tone: 'amber' },
    { label: 'SUPERVISORY INSPECTION', note: 'ACTIVE THEMES', value: inspections, icon: <ScanEye size={17} />, tone: 'violet', action: onInspectionsClick },
    { label: 'UPCOMING DEADLINES', note: 'NEXT 90 DAYS', value: deadlines, icon: <CalendarClock size={17} />, tone: 'green' },
  ]

  return (
    <section className="kpi-grid" aria-label="Executive indicators">
      {cards.map((card) => (
        <button key={card.label} className={`kpi-card ${card.tone}`} onClick={card.action} disabled={!card.action} aria-label={`${card.value} ${card.label.toLowerCase()}`}>
          <div className="kpi-top"><span>{card.label}</span><span className="kpi-icon">{card.icon}</span></div>
          <div className="kpi-bottom"><strong>{String(card.value).padStart(2, '0')}</strong><span>{card.note}</span></div>
        </button>
      ))}
    </section>
  )
}
