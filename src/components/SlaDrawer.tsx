import { ArrowUpRight, ShieldCheck, X } from 'lucide-react'
import { useEffect } from 'react'

interface SlaDrawerProps {
  open: boolean
  onClose: () => void
}

const markets = ['HK', 'CN', 'SG', 'TH', 'MY']
const comparisons = [
  {
    topic: 'Cyber incident notification clock',
    values: ['Prompt notification to IA under applicable requirements', 'Report under applicable cybersecurity / data rules', 'MAS notification requirements apply; assess materiality and timing', 'Sector and personal-data reporting rules apply', 'BNM RMiT and applicable cyber incident reporting apply'],
  },
  {
    topic: 'Annual pen-test / audit mandate',
    values: ['Risk-based assurance; confirm current IA requirements', 'Assess network security and sector-specific controls', 'MAS TRM and cyber hygiene control expectations', 'OIC / national requirements vary by entity and system', 'BNM RMiT technology risk assurance expectations'],
  },
  {
    topic: 'Cross-border data transfer',
    values: ['PDPO safeguards; assess section 33 commencement and guidance', 'PIPL transfer mechanism and security assessment may apply', 'PDPA transfer limitation and comparable protection', 'PDPA transfer safeguards under applicable rules', 'PDPA transfer requirements; assess current provisions'],
  },
  {
    topic: 'AI governance',
    values: ['Conduct, governance and IA insurtech guidance', 'Sector rules and algorithm / data requirements apply', 'MAS FEAT principles and financial-sector guidance', 'General privacy and sector duties; monitor evolving policy', 'BNM policy expectations and fair-treatment principles'],
  },
  {
    topic: 'AML / CDD triggers',
    values: ['Risk-based CDD, ongoing monitoring and STR duties', 'Customer identification, monitoring and reporting duties', 'MAS AML/CFT Notices for insurers; risk-based CDD', 'AMLO customer identification and suspicious reporting', 'BNM AML/CFT and sanctions policy requirements'],
  },
]

export default function SlaDrawer({ open, onClose }: SlaDrawerProps) {
  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="drawer-layer sla-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <aside className="detail-drawer sla-drawer" role="dialog" aria-modal="true" aria-labelledby="sla-title">
        <div className="drawer-top"><span className="drawer-kicker">QUICK REFERENCE / SUPERVISORY BASELINES</span><button className="icon-button drawer-close" onClick={onClose} aria-label="Close supervisory comparison"><X size={18} /></button></div>
        <div className="drawer-content">
          <span className="sla-title-icon"><ShieldCheck size={18} /> CONTROL ROOM REFERENCE</span>
          <h2 id="sla-title">Supervisory SLA &amp; thresholds</h2>
          <p className="sla-intro">A directional comparison for triage across five markets. Requirements depend on the entity, event and current local rules; verify against primary sources before action.</p>
          <div className="sla-table-wrap"><table className="sla-table"><thead><tr><th>SUPERVISORY TOPIC</th>{markets.map((market) => <th key={market}>{market}</th>)}</tr></thead><tbody>{comparisons.map((row) => <tr key={row.topic}><th>{row.topic}</th>{row.values.map((value, index) => <td key={markets[index]}>{value}</td>)}</tr>)}</tbody></table></div>
          <div className="sla-note"><b>Important:</b> This matrix deliberately avoids giving a single universal notification clock or annual testing cadence where requirements vary by event, entity scope and regulator direction.</div>
          <a className="source-link" href="https://www.iais.org/" target="_blank" rel="noreferrer">Review primary supervisory sources <ArrowUpRight size={15} /></a>
        </div>
      </aside>
    </div>
  )
}
