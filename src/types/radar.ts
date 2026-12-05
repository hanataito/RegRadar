export const JURISDICTIONS = ['HK', 'CN', 'SG', 'TH', 'MY', 'GLOBAL'] as const
export type Jurisdiction = (typeof JURISDICTIONS)[number]

export const DOMAINS = ['Cybersecurity', 'Data', 'AI', 'AML'] as const
export type Domain = (typeof DOMAINS)[number]

export type Lifecycle =
  | 'Binding Guideline / Circular'
  | 'Consultation Draft'
  | 'Inspection / Enforcement Signal'
  | 'Best Practice Standard'

export type Severity = 'Low' | 'Elevated' | 'High' | 'Critical'
export type Provenance = 'Official Regulator' | 'Verified Regulatory News'

export interface RadarItem {
  id: string
  date: string
  jurisdiction: Jurisdiction
  regulator: string
  domain: Domain
  lifecycle: Lifecycle
  severity: Severity
  provenance: Provenance
  title: string
  summary: string
  whyItMatters: string
  effectiveDate?: string
  sourceUrl: string
  functions: string[]
  controls: string[]
  benchmarkMarkets?: Jurisdiction[]
}

export interface RadarDataset {
  lastSynced: string
  sourcesChecked: number
  entries: RadarItem[]
}

export interface PulseCell {
  jurisdiction: Exclude<Jurisdiction, 'GLOBAL'>
  domain: Domain
  score: number
  intensity: Severity
  updates: number
  inspectionSignals: number
  summary: string
}
