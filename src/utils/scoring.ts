import type { Jurisdiction, PulseCell, RadarItem, Severity } from '../types/radar'
import { DOMAINS } from '../types/radar'

export const CORE_JURISDICTIONS = ['HK', 'CN', 'SG', 'TH', 'MY'] as const

const pulseNarratives: Record<string, string> = {
  'SG-Cybersecurity': 'MAS continues to emphasise fast incident notification, operational resilience and third-party risk across financial services.',
  'TH-Data': 'Thailand’s privacy regime keeps consent, sensitive personal data and cross-border transfer controls firmly in focus.',
  'HK-AI': 'Supervisory attention is converging on explainability, model governance and responsible use of AI in customer decisions.',
  'CN-Data': 'Data security, personal information protection and cross-border transfer obligations remain a material operating consideration.',
  'MY-AML': 'Supervisors are prioritising risk-based customer due diligence, sanctions screening and financial crime controls.',
}

const fallbackNarratives: Record<string, string> = {
  Cybersecurity: 'Cyber resilience and technology-risk expectations are shaping supervisory conversations across the market.',
  Data: 'Privacy, data governance and cross-border processing obligations remain active areas for insurers.',
  AI: 'Governance of automated decisions and emerging AI use cases is an evolving supervisory priority.',
  AML: 'Financial crime controls, customer due diligence and sanctions screening continue to attract oversight.',
}

export function getPulseIntensity(score: number): Severity {
  if (score >= 72) return 'Critical'
  if (score >= 48) return 'High'
  if (score >= 24) return 'Elevated'
  return 'Low'
}

export function calculatePulse(items: RadarItem[], now = new Date()): PulseCell[] {
  return CORE_JURISDICTIONS.flatMap((jurisdiction) =>
    DOMAINS.map((domain) => {
      const recent = items.filter((item) => {
        const age = (now.getTime() - new Date(item.date).getTime()) / 86_400_000
        return item.jurisdiction === jurisdiction && item.domain === domain && age >= -1 && age <= 180
      })
      const last30 = recent.filter((item) => {
        const age = (now.getTime() - new Date(item.date).getTime()) / 86_400_000
        return age <= 30
      })
      const inspections = recent.filter((item) => item.lifecycle === 'Inspection / Enforcement Signal').length
      const binding = recent.filter((item) => item.lifecycle === 'Binding Guideline / Circular').length
      const consultations = recent.filter((item) => item.lifecycle === 'Consultation Draft').length
      const weighted = Math.min(100, last30.length * 15 + inspections * 25 + binding * 14 + consultations * 10)
      const score = Math.max(weighted, Math.min(100, recent.length * 12))

      return {
        jurisdiction,
        domain,
        score,
        intensity: getPulseIntensity(score),
        updates: recent.length,
        inspectionSignals: inspections,
        summary:
          pulseNarratives[`${jurisdiction}-${domain}`] ??
          `${jurisdiction} is seeing activity around ${fallbackNarratives[domain].toLowerCase()}`,
      }
    }),
  )
}

export function formatJurisdiction(jurisdiction: Jurisdiction): string {
  const names: Record<Jurisdiction, string> = {
    HK: 'Hong Kong',
    CN: 'Mainland China',
    SG: 'Singapore',
    TH: 'Thailand',
    MY: 'Malaysia',
    GLOBAL: 'Global benchmarks',
  }
  return names[jurisdiction]
}

export function isWithinDays(dateValue: string, days: number, now = new Date()): boolean {
  const date = new Date(dateValue)
  const delta = date.getTime() - now.getTime()
  return delta >= 0 && delta <= days * 86_400_000
}
