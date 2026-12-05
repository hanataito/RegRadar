import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dataPath = resolve(root, 'public/data/radar-data.json')
const fallbackDataPath = resolve(root, 'src/data/radar-data.json')
const now = new Date()
const timeoutMs = 12_000
const maxEntries = 300

const feeds = [
  { name: 'NIST Cybersecurity and AI', url: 'https://www.nist.gov/news-events/news/rss.xml', provenance: 'Official Regulator', regulator: 'NIST', jurisdiction: 'GLOBAL' },
  { name: 'UK FCA', url: 'https://www.fca.org.uk/news/rss.xml', provenance: 'Official Regulator', regulator: 'FCA', jurisdiction: 'GLOBAL' },
  { name: 'European Commission', url: 'https://ec.europa.eu/commission/presscorner/api/rss?language=en', provenance: 'Official Regulator', regulator: 'EU Commission', jurisdiction: 'GLOBAL' },
  { name: 'Insurance Journal', url: 'https://www.insurancejournal.com/rss/news/', provenance: 'Verified Regulatory News', regulator: 'Insurance Journal', jurisdiction: 'GLOBAL' },
  { name: 'Asia Insurance Review', url: 'https://www.asiainsurancereview.com/rss', provenance: 'Verified Regulatory News', regulator: 'Asia Insurance Review', jurisdiction: 'GLOBAL' },
  { name: 'MAS newsroom', url: 'https://www.mas.gov.sg/news/rss', provenance: 'Official Regulator', regulator: 'MAS', jurisdiction: 'SG' },
  { name: 'Hong Kong IA newsroom', url: 'https://www.ia.org.hk/en/infocenter/press_releases/rss.xml', provenance: 'Official Regulator', regulator: 'IA', jurisdiction: 'HK' },
  { name: 'BNM newsroom', url: 'https://www.bnm.gov.my/rss', provenance: 'Official Regulator', regulator: 'BNM', jurisdiction: 'MY' },
]

const globalFrameworkTerms = ['dora', 'gdpr', 'eu ai act', 'artificial intelligence act', 'naic model bulletin', 'nydfs part 500', 'nist csf', 'nist cybersecurity framework', 'ai rmf', 'iso/iec 27001', 'iso 42001', 'fatf recommendations', 'iais application paper']
const regulatoryTerms = ['regulation', 'regulatory', 'regulator', 'guideline', 'guidance', 'consultation', 'draft', 'supervisory', 'supervision', 'compliance', 'policy', 'directive', 'act', 'legislation', 'rule', 'law', 'notice', 'standard', 'framework', 'recommendation', 'bulletin', 'enforcement', 'requirements', 'incident reporting']

const domainRules = [
  { domain: 'Cybersecurity', terms: ['cyber security', 'cybersecurity', 'cyber attack', 'cyber incident', 'ransomware', 'information security', 'technology risk', 'operational resilience', 'penetration test', 'security breach', 'critical infrastructure', 'dora'] },
  { domain: 'AI', terms: ['artificial intelligence', ' ai ', 'generative ai', 'genai', 'machine learning', 'automated decision', 'algorithmic', 'model governance', 'ai act', 'feat principles', 'ai rmf'] },
  { domain: 'Data', terms: ['personal data', 'data privacy', 'data protection', 'cross-border data', 'cross border data', 'data transfer', 'data governance', 'privacy', 'pipl', 'gdpr', 'pdpa', 'data security'] },
  { domain: 'AML', terms: ['anti-money laundering', 'anti money laundering', ' aml ', 'countering the financing', 'money laundering', 'terrorist financing', 'customer due diligence', 'beneficial ownership', 'sanctions', 'suspicious transaction', 'kyc'] },
]

const jurisdictionRules = [
  { jurisdiction: 'HK', terms: ['hong kong', 'insurance authority of hong kong', 'hong kong insurance authority', 'pcpd', 'jfiu'] },
  { jurisdiction: 'CN', terms: ['mainland china', 'china', 'nfra', 'national financial regulatory administration', 'cac', 'cyberspace administration of china', 'pboc', 'pipl'] },
  { jurisdiction: 'SG', terms: ['singapore', 'monetary authority of singapore', 'mas singapore', 'pdpc singapore', 'csa singapore'] },
  { jurisdiction: 'TH', terms: ['thailand', 'thai', 'office of insurance commission', 'oic thailand', 'amlo thailand', 'pdpc thailand', 'ncsa thailand'] },
  { jurisdiction: 'MY', terms: ['malaysia', 'bank negara malaysia', 'bnm malaysia', 'jpdp', 'nacsa malaysia'] },
]

const regulators = [
  ['Hong Kong', 'IA'], ['Insurance Authority', 'IA'], ['PCPD', 'PCPD'], ['JFIU', 'JFIU'],
  ['NFRA', 'NFRA'], ['CAC', 'CAC'], ['PBOC', 'PBOC'],
  ['Monetary Authority of Singapore', 'MAS'], ['MAS', 'MAS'], ['PDPC', 'PDPC'], ['CSA', 'CSA'],
  ['OIC', 'OIC'], ['AMLO', 'AMLO'], ['NACSA', 'NACSA'], ['Bank Negara Malaysia', 'BNM'], ['BNM', 'BNM'], ['JPDP', 'JPDP'],
  ['EIOPA', 'EIOPA'], ['European Commission', 'EU Commission'], ['NAIC', 'NAIC'], ['NIST', 'NIST'], ['FATF', 'FATF'], ['IAIS', 'IAIS'], ['ISO', 'ISO/IEC'],
]

function decodeXml(value = '') {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function readTag(xml, tag) {
  const escapedTag = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = xml.match(new RegExp(`<${escapedTag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escapedTag}\\s*>`, 'i'))
  return match ? decodeXml(match[1]) : ''
}

function parseFeed(xml) {
  const blocks = [...xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi)]
  return blocks.map(([, kind, content]) => {
    let link = ''
    if (kind.toLowerCase() === 'entry') {
      const href = content.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?>/i)
      link = href?.[1] ?? ''
    } else {
      link = readTag(content, 'link')
    }
    let safeLink
    try {
      const parsed = new URL(link.trim())
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null
      safeLink = parsed.href
    } catch {
      return null
    }
    return {
      title: readTag(content, 'title'),
      description: readTag(content, 'description') || readTag(content, 'summary') || readTag(content, 'content'),
      link: safeLink,
      date: readTag(content, 'pubDate') || readTag(content, 'published') || readTag(content, 'updated') || readTag(content, 'date'),
    }
  }).filter((item) => item?.title && item.link)
}

function normalizeText(value) {
  return ` ${value.toLocaleLowerCase('en-GB').replace(/[^a-z0-9]+/g, ' ').trim()} `
}

function containsTerm(text, term) {
  return text.includes(normalizeText(term))
}

function classify(item, feed) {
  const text = normalizeText(`${item.title} ${item.description}`)
  const domainMatch = domainRules
    .map(({ domain, terms }) => ({ domain, score: terms.reduce((sum, term) => sum + (containsTerm(text, term) ? 1 : 0), 0) }))
    .sort((a, b) => b.score - a.score)[0]
  if (!domainMatch || domainMatch.score === 0) return null
  const hasRegulatoryContext = regulatoryTerms.some((term) => containsTerm(text, term))
  const hasInsuranceContext = ['insurance', 'insurer', 'insurers', 'financial services', 'financial institution', 'policyholder', 'prudential'].some((term) => containsTerm(text, term))
  const hasBenchmarkContext = globalFrameworkTerms.some((term) => containsTerm(text, term))
  if (!hasRegulatoryContext || !(hasInsuranceContext || hasBenchmarkContext || feed.jurisdiction !== 'GLOBAL')) return null

  let jurisdiction = feed.jurisdiction
  for (const rule of jurisdictionRules) {
    if (rule.terms.some((term) => containsTerm(text, term))) {
      jurisdiction = rule.jurisdiction
      break
    }
  }
  const regulator = regulators.find(([term]) => containsTerm(text, term))?.[1] ?? feed.regulator
  const stageText = text
  const lifecycle = /inspection|enforcement|fine|penalty|investigation|supervisory action|examines|supervision/.test(stageText)
    ? 'Inspection / Enforcement Signal'
    : /consultation|draft|seeks feedback|proposed rule|proposal|request for comment/.test(stageText)
      ? 'Consultation Draft'
      : /effective|enters into force|mandatory|binding|must|required|regulation|directive|circular|notice|issued rule/.test(stageText)
        ? 'Binding Guideline / Circular'
        : 'Best Practice Standard'
  const severityScore =
    (/effective|deadline|must|required|mandatory|binding|penalty|fine|enforcement|breach/.test(stageText) ? 2 : 0) +
    (/cyber|ransomware|incident|sanction|critical|insurance|personal data/.test(stageText) ? 1 : 0)
  const severity = severityScore >= 3 ? 'Critical' : severityScore >= 2 ? 'High' : severityScore >= 1 ? 'Elevated' : 'Low'
  const date = new Date(item.date)
  const published = Number.isNaN(date.getTime()) ? now.toISOString().slice(0, 10) : date.toISOString().slice(0, 10)
  const id = createHash('sha256').update(item.link).digest('hex').slice(0, 20)
  const cleanDescription = item.description.slice(0, 500)
  const benchmarkMatches = ['HK', 'CN', 'SG', 'TH', 'MY'].filter((market) => containsTerm(text, market))

  return {
    id: `feed-${id}`,
    date: published,
    jurisdiction: jurisdiction === 'GLOBAL' ? 'GLOBAL' : jurisdiction,
    regulator,
    domain: domainMatch.domain,
    lifecycle,
    severity,
    provenance: feed.provenance,
    title: item.title.slice(0, 240),
    summary: cleanDescription || `${item.title} — review the source publication for scope and applicability.`,
    whyItMatters: 'Assess applicability to local insurance entities, affected customer journeys and control owners; verify requirements against the primary publication.',
    sourceUrl: item.link,
    functions: ['Compliance', 'IT/Sec'],
    controls: domainMatch.domain === 'AI' ? ['NIST AI RMF', 'IAIS Application Paper on AI'] : domainMatch.domain === 'AML' ? ['FATF Recommendations'] : ['NIST CSF 2.0', 'ISO/IEC 27001:2022'],
    ...(jurisdiction === 'GLOBAL' && benchmarkMatches.length ? { benchmarkMarkets: benchmarkMatches } : {}),
  }
}

async function fetchFeed(feed) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(feed.url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'RegRadar/1.0 (+https://github.com/hanataito/RegRadar)', Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' },
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const xml = await response.text()
    if (!/<(?:rss|feed|rdf:RDF)\b/i.test(xml)) throw new Error('Response is not recognisable RSS/Atom XML')
    return parseFeed(xml).map((entry) => classify(entry, feed)).filter(Boolean)
  } finally {
    clearTimeout(timer)
  }
}

async function main() {
  const existing = JSON.parse(await readFile(dataPath, 'utf8'))
  if (!existing || !Array.isArray(existing.entries)) throw new Error(`Invalid radar dataset at ${dataPath}`)
  const results = await Promise.allSettled(feeds.map(async (feed) => {
    const items = await fetchFeed(feed)
    console.log(`${feed.name}: classified ${items.length} relevant item(s)`)
    return items
  }))
  const fetched = []
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') fetched.push(...result.value)
    else console.warn(`${feeds[index].name}: skipped (${result.reason instanceof Error ? result.reason.message : String(result.reason)})`)
  })
  const successfulFeeds = results.filter((result) => result.status === 'fulfilled').length
  if (successfulFeeds === 0) {
    console.warn('No feeds were available; keeping the last successful dataset unchanged.')
    return
  }

  const curatedEntries = existing.entries.filter((item) => !item.id?.startsWith('feed-'))
  const refreshedFeedEntries = existing.entries
    .filter((item) => item.id?.startsWith('feed-'))
    .map((item) => classify({
      title: item.title,
      description: item.summary,
      link: item.sourceUrl,
      date: item.date,
    }, {
      name: item.regulator,
      url: item.sourceUrl,
      provenance: item.provenance,
      regulator: item.regulator,
      jurisdiction: item.jurisdiction,
    }))
    .filter(Boolean)
  const retentionCutoff = now.getTime() - 365 * 86_400_000
  const seen = new Set()
  const entries = [...fetched, ...refreshedFeedEntries, ...curatedEntries]
    .filter((item) => {
      if (item.id?.startsWith('feed-') && new Date(item.date).getTime() < retentionCutoff) return false
      const key = item.id || item.sourceUrl
      if (!key || seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, maxEntries)

  const output = {
    lastSynced: now.toISOString(),
    sourcesChecked: successfulFeeds,
    entries,
  }
  const json = `${JSON.stringify(output, null, 2)}\n`
  await Promise.all([
    writeFile(dataPath, json, 'utf8'),
    writeFile(fallbackDataPath, json, 'utf8'),
  ])
  console.log(`Wrote ${entries.length} unique entries from ${successfulFeeds}/${feeds.length} available feeds.`)
}

main().catch((error) => {
  console.error('Radar data update failed:', error)
  process.exitCode = 1
})
