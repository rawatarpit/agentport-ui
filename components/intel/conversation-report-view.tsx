import Link from 'next/link'
import { setupIndustryValue, setupSectorValue } from '@/lib/intelligence/sectors'
import type { HostedReport, HostedReportSection } from '@/lib/intelligence/types'

type DailyScenario = { value: number; lower: number; upper: number; unit: 'prompts_per_day'; platform: string; geography: string; asOf: string; confidence: 'low' | 'medium' | 'high' }
type PlatformActivity = { platform: string; value: number; display: string; unit: 'weekly_users' | 'weekly_prompts' | 'monthly_users' | 'agent_request_share'; period: string; geography: string; scope: string; label: string }

function platformActivity(section: HostedReportSection | undefined): PlatformActivity[] {
  if (!Array.isArray(section?.platformActivity)) return []
  const units = new Set(['weekly_users', 'weekly_prompts', 'monthly_users', 'agent_request_share'])
  return section.platformActivity.flatMap((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return []
    const data = item as Record<string, unknown>
    if (typeof data.platform !== 'string' || typeof data.display !== 'string' || typeof data.period !== 'string'
      || typeof data.geography !== 'string' || typeof data.scope !== 'string' || typeof data.label !== 'string'
      || typeof data.unit !== 'string' || !units.has(data.unit) || typeof data.value !== 'number') return []
    return [data as PlatformActivity]
  })
}

function dailyScenario(section: HostedReportSection | undefined): DailyScenario | null {
  const candidate = section?.estimate
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return null
  const { value, lower, upper, unit, platform, geography, asOf, confidence } = candidate
  if (typeof value !== 'number' || typeof lower !== 'number' || typeof upper !== 'number'
    || !Number.isFinite(value) || !Number.isFinite(lower) || !Number.isFinite(upper)
    || lower < 0 || lower > value || value > upper || unit !== 'prompts_per_day'
    || typeof platform !== 'string' || typeof geography !== 'string' || typeof asOf !== 'string'
    || !['low', 'medium', 'high'].includes(String(confidence))) return null
  return { value, lower, upper, unit, platform, geography, asOf, confidence: confidence as DailyScenario['confidence'] }
}

function displayCount(value: number) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value)
}

function ScenarioGraphic({ estimate }: { estimate: DailyScenario }) {
  const upper = Math.max(estimate.upper, 1)
  const left = Math.max(0, Math.min(100, 100 * estimate.lower / upper))
  const point = Math.max(0, Math.min(100, 100 * estimate.value / upper))
  return <div className="ap-panel-muted p-5 sm:p-7" aria-label={`Estimated daily prompts, ${displayCount(estimate.lower)} to ${displayCount(estimate.upper)} prompts per day`}>
    <p className="!mt-0 ap-label !text-ap-brand">Modeled daily estimate · {estimate.confidence} confidence</p>
    <div className="mt-3 flex flex-wrap items-end gap-x-4 gap-y-1"><strong className="font-ap-display tabular-nums text-[clamp(2rem,5vw,3.5rem)] leading-none tracking-[-.06em] text-ap-brand-dark">{displayCount(estimate.value)}</strong><span className="pb-1 text-sm text-ap-brand-dark">prompts per day</span></div>

    <div className="relative mt-5 h-4 rounded-full bg-white" role="img" aria-label={`Scenario range from ${displayCount(estimate.lower)} to ${displayCount(estimate.upper)}, central value ${displayCount(estimate.value)}`}>
      <div className="absolute inset-y-0 rounded-full bg-ap-brand" style={{ left: `${left}%`, right: '0%' }} />
      <div className="absolute -top-1 h-6 w-1 rounded-full bg-ap-ink" style={{ left: `${point}%` }} />
    </div>
    <div className="mt-2 flex justify-between text-xs text-ap-text-dim"><span>Low · {displayCount(estimate.lower)}</span><span>High · {displayCount(estimate.upper)}</span></div>
    <p className="!mt-4 text-sm text-ap-text-dim">{estimate.platform} · {estimate.geography} · Based on {estimate.asOf} activity</p>
    <p className="mt-1 text-xs text-ap-text-dim">Historical chat sample · Apr 2023–Apr 2024</p>
  </div>
}

function lines(section: HostedReportSection | undefined): string[] {
  if (!section || !Array.isArray(section.claims)) return []
  return section.claims.flatMap((claim) => claim && typeof claim === 'object' && !Array.isArray(claim)
    && 'text' in claim && typeof claim.text === 'string' ? [claim.text] : [])
}

function count(value: string) {
  return Number(value.replaceAll(',', ''))
}

function readReport(report: HostedReport) {
  const section = (id: string) => report.legacySections?.find(item => item.id === id)
  const text = (id: string) => lines(section(id))
  const demand = section('industry_demand')
  const intent = text('commercial_intent')
  const purchase = intent.join(' ').match(/([\d,]+) of ([\d,]+) chats \(([\d.]+)%\) contained purchase or price wording/)
  const cues = intent.join(' ').match(/Purchase terms appeared in ([\d,]+) chats, price terms in ([\d,]+), comparison terms in ([\d,]+) and recommendation terms in ([\d,]+)/)
  const topics = Array.from((text('product_topics')[0] ?? '').matchAll(/“([^”]+)” in ([\d,]+) chats/g),
    match => ({ label: match[1], value: count(match[2]) }))
  const tests = section('public_competitor_landscape')
  const scope = typeof tests?.title === 'string' ? tests.title.match(/^AI suggestions for (.+) in (.+)$/) : null
  const gap = text('information_gap')
  const story = text('category_story')
  const adoption = text('industry_ai_adoption')
  const growth = adoption.join(' ').match(/Across (\d+) surveyed markets, AI use in shopping rose from (\d+)% in (\d+) to (\d+)% in (\d+)/)
  const evaluation = adoption.join(' ').match(/About (\d+)% of shopping chats involved evaluating options from (.+?)\./)
  const festival = adoption.join(' ').match(/India’s (\d+) festive season, (\d+)% of surveyed AI users said AI helped them decide. The study reports ([\d.]+) chatbot consultations/)
  const health = story.join(' ').match(/(\d+)% of Indian respondents used AI to look up health or wellness concerns, versus (\d+)% globally/)
  const nutrition = gap.join(' ').match(/(\d+)% of Indian respondents were comfortable with AI nutrition assistance versus (\d+)% globally/)
  const electronics = gap.join(' ').match(/India estimate puts AI adoption in electronics shopping at (\d+)%/)
  const links = text('ai_ecosystem')[0]?.match(/([\d,]+) of ([\d,]+) first replies .* included a web address/)
  return {
    category: report.industry ?? 'Your category', benchmark: demand?.title, estimate: dailyScenario(demand),
    activity: platformActivity(demand), purchase, cues, topics, tests: lines(tests), scope,
    growth, festival, health, nutrition, electronics, links, evaluation, advice: gap[0], story, adoption,
    gap, ecosystem: text('ai_ecosystem'),
  }
}

function Bars({ rows, percent = false }: { rows: { label: string; value: number }[]; percent?: boolean }) {
  const max = percent ? 100 : Math.max(1, ...rows.map(row => row.value))
  return <div className="space-y-4">
    {rows.map(({ label, value }) => <div key={label}>
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="capitalize text-ap-text">{label}</span>
        <strong className="tabular-nums text-ap-ink">{displayCount(value)}{percent && '%'}</strong>
      </div>
      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-ap-brand-soft" aria-hidden="true">
        <div className="h-full rounded-full bg-ap-brand" style={{ width: `${100 * value / max}%` }} />
      </div>
    </div>)}
  </div>
}

function Ring({ value, label, note }: { value: number; label: string; note: string }) {
  return <div className="ap-panel flex min-w-0 flex-col items-center justify-center gap-4 p-5 text-center">
    <div className="grid aspect-square w-36 place-items-center rounded-full"
      style={{ background: `conic-gradient(rgb(var(--ap-brand)) ${value}%, rgb(var(--ap-brand-soft)) 0)` }}>
      <strong className="grid h-[80%] w-[80%] place-items-center rounded-full bg-white font-ap-display text-3xl tracking-tight text-ap-ink">{value}%</strong>
    </div>
    <div><h3 className="font-semibold text-ap-ink">{label}</h3><p className="mt-1 text-xs leading-5 text-ap-text-dim">{note}</p></div>
  </div>
}

function Chart({ title, note, rows, percent }: { title: string; note: string; rows: { label: string; value: number }[]; percent?: boolean }) {
  return <div className="ap-panel min-w-0 p-5 sm:p-6">
    <h3 className="font-semibold text-ap-ink">{title}</h3>
    <p className="mb-5 mt-1 text-xs leading-5 text-ap-text-dim">{note}</p>
    <Bars rows={rows} percent={percent} />
  </div>
}

function Evidence({ lines }: { lines: string[] }) {
  return <details className="mt-4 text-sm text-ap-text-dim">
    <summary className="cursor-pointer font-medium text-ap-brand">Read the findings</summary>
    {lines.map(line => <p key={line} className="mt-3 leading-6">{line}</p>)}
  </details>
}

function PlatformGrid({ activity }: { activity: PlatformActivity[] }) {
  const groups = [
    { label: 'Weekly users', unit: 'weekly_users' },
    { label: 'Monthly users', unit: 'monthly_users' },
    { label: 'Weekly prompts', unit: 'weekly_prompts' },
    { label: 'AI agent requests', unit: 'agent_request_share' },
  ]
  return <div className="grid gap-3 sm:grid-cols-2" aria-label="Platform activity with separate units">
    {groups.map(group => {
      const metrics = activity.filter(item => item.unit === group.unit)
      if (!metrics.length) return null
      return <div key={group.unit} className="ap-panel p-5">
        <h3 className="ap-label !text-ap-brand">{group.label}</h3>
        {metrics.map(item => <div key={item.platform + item.scope} className="mt-4 flex items-center justify-between gap-3">
          <div><p className="text-sm font-semibold text-ap-ink">{item.platform}</p>
            <p className="text-xs leading-5 text-ap-text-dim">{item.scope} · {item.geography} · {item.period}</p>
          </div>
          <strong className="shrink-0 font-ap-display text-2xl font-semibold tracking-tight text-ap-brand-dark">{item.display}</strong>
        </div>)}
        {group.unit === 'agent_request_share' && <p className="mt-2 text-xs text-ap-text-dim">Share of requests on the observed network</p>}
      </div>
    })}
  </div>
}

function ShoppingSignals({ data }: { data: ReturnType<typeof readReport> }) {
  const { growth, festival, health, nutrition, electronics, evaluation } = data
  const comparisons = [
    { title: 'AI for health and wellness questions', values: health },
    { title: 'Comfort with AI nutrition advice', values: nutrition },
  ]
  if (!growth && !festival && !health && !nutrition && !electronics && !evaluation) return <p>{data.adoption[0] ?? "No survey figures available for this category."}</p>
  return <div className="grid gap-4 sm:grid-cols-2">
    {growth && <Chart title="Shoppers using AI" note={`${growth[1]} surveyed markets · share of respondents`} percent rows={[
      { label: growth[3], value: count(growth[2]) }, { label: growth[5], value: count(growth[4]) },
    ]} />}
    {festival && <Ring value={count(festival[2])} label="AI helped them decide" note={`Surveyed AI users · India’s ${festival[1]} festive season`} />}
    {comparisons.map(({ title, values }) => values && <Chart key={title} title={title} note="2026 survey · share of respondents" percent rows={[
      { label: 'India', value: count(values[1]) }, { label: 'Global', value: count(values[2]) },
    ]} />)}
    {electronics && <Ring value={count(electronics[1])} label="AI adoption in electronics shopping" note="India · estimated share" />}
    {evaluation && <Ring value={count(evaluation[1])} label="Shopping chats evaluating options"
      note={`Approximate share · one assistant · ${evaluation[2]}`} />}
    {festival && <div className="ap-panel-muted flex flex-col justify-center p-5 sm:p-6">
      <strong className="font-ap-display text-4xl font-semibold text-ap-brand-dark">{festival[3]}</strong>
      <h3 className="mt-1 font-semibold">Chatbot consultations per shopper</h3>
      <p className="mt-1 text-xs text-ap-text-dim">Average across seven retail categories · India, festive season {festival[1]}</p>
    </div>}
  </div>
}

function DecisionGuide({ data }: { data: ReturnType<typeof readReport> }) {
  const { advice, links } = data
  const fields = advice?.match(/(?:give the assistant the|keep) (.+) together\./)?.[1]
  const factors = fields?.split(/, | and /) ?? []
  const takeaway = advice?.split(' together. ')[1]
  const total = links && count(links[2])
  const linked = links && count(links[1])
  return <div className="grid gap-4 sm:grid-cols-2">
    {total && linked !== null && linked <= total ? <div className="ap-panel p-5 sm:p-6">
      <h3 className="font-semibold">How often did AI include a link?</h3>
      <p className="mt-1 text-xs text-ap-text-dim">Historical chats · all markets · Apr 2023–Apr 2024</p>
      <div className="mt-4 flex items-baseline gap-2">
        <strong className="font-ap-display text-4xl font-semibold tracking-tight text-ap-brand-dark">{displayCount(linked)}</strong>
        <span className="text-sm text-ap-text-dim">of {displayCount(total)} first replies</span>
      </div>
      <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-ap-brand-soft" aria-hidden="true">
        <div className="bg-ap-brand" style={{ width: `${100 * linked / total}%` }} />
      </div>
      <p className="mt-3 text-sm text-ap-text-dim">{displayCount(total - linked)} replies had no link. Give shoppers enough detail to compare products in the answer itself.</p>
    </div> : null}
    <div className="ap-panel-muted p-5 sm:p-6">
      <h3 className="font-semibold">{factors.length ? 'What to show side by side' : 'What to test next'}</h3>
      {factors.length ? <ul className="mt-4 grid grid-cols-2 gap-2">
        {factors.map(name => <li key={name} className="flex items-center gap-2 rounded-[var(--ap-radius)] bg-white p-3 text-sm font-medium">
          <span aria-hidden="true" className="text-ap-brand">✓</span><span className="capitalize">{name}</span>
        </li>)}
      </ul> : <p className="mt-3 text-sm leading-6">{advice ?? data.story[0]?.split('. ')[0] ?? 'Compare the answers to a first purchase question and a budget question.'}</p>}
      {takeaway && <p className="mt-4 text-sm text-ap-brand-dark">{takeaway}</p>}
    </div>
  </div>
}

export function ConversationReportView({ report, signedIn }: { report: HostedReport; signedIn?: boolean }) {
  const data = readReport(report)
  const { category, purchase, cues, topics, tests, scope, estimate, activity } = data
  const setup = report.industry
    ? '/setup?' + new URLSearchParams({ setupIndustry: setupIndustryValue(report.industry), setupSector: setupSectorValue(report.industry) })
    : '/setup'
  const intentRows = cues ? [
    { label: 'Recommendations', value: count(cues[4]) },
    { label: 'Comparisons', value: count(cues[3]) },
    { label: 'Price', value: count(cues[2]) },
    { label: 'Purchase', value: count(cues[1]) },
  ].sort((a, b) => b.value - a.value) : []
  const sample = 'Historical chats · all markets · Apr 2023–Apr 2024'
  const market = report.geography?.replaceAll('_', ' ') ?? 'Your market'
  const profileSections = report.legacySections ?? []
  const isProfileBrief = profileSections.some(item => item.id === 'business_overview')
    && !profileSections.some(item => item.id === 'industry_demand' || item.id === 'commercial_intent')
  const groups = [
    { title: 'Business and industry', ids: ['business_overview', 'industry_ai_adoption'] },
    { title: 'How customers use AI', ids: ['consumer_ai_behaviour', 'relevant_ai_platforms'] },
    { title: 'Competitors and discovery', ids: ['public_competitor_landscape', 'website_ai_discoverability'] },
    { title: 'Agent readiness', ids: ['agentic_commerce_readiness', 'identified_gaps'] },
    { title: 'Opportunities and next steps', ids: ['commercial_opportunities', 'recommended_actions'] },
  ]
  const sections = isProfileBrief ? groups.flatMap(({ title, ids }) => {
    const findings = profileSections.filter(item => ids.includes(item.id) && lines(item).length)
    if (!findings.length) return []
    return [{ title, content: <div className="grid gap-4 sm:grid-cols-2">
      {findings.map(item => <div key={item.id} className="rounded-xl border border-ap-line p-5">
        <h3 className="font-semibold text-ap-ink">{String(item.title ?? '')}</h3>
        {lines(item).map(line => <p key={line} className="mt-3 leading-6">{line}</p>)}
      </div>)}
    </div> }]
  }) : [
    { title: 'AI conversation volume', content: <>
      {typeof data.benchmark === 'string' && <p className="font-medium text-ap-ink">{data.benchmark}</p>}
      {estimate && <ScenarioGraphic estimate={estimate} />}
      {activity.length > 0 && <PlatformGrid activity={activity} />}
      {!estimate && <p>Category volume is unavailable for this market.</p>}
    </> },
    { title: 'What shoppers ask about', content: <>
      <div className="grid gap-4 sm:grid-cols-2">
        {purchase && <Ring value={Number(purchase[3])} label="Chats with price or purchase language"
          note={`${purchase[1]} of ${purchase[2]} category chats · ${sample}`} />}
        {intentRows.length > 0 && <Chart title="Shopping signals" note={`Chats per signal · signals can overlap · ${sample}`} rows={intentRows} />}
        {topics.length > 0 && <div className="sm:col-span-2"><Chart title="Products people mention"
          note={`Chats per product · products can overlap · ${sample}`} rows={topics.sort((a, b) => b.value - a.value)} /></div>}
      </div>
      {!purchase && !cues && !topics.length && <p>There are too few matching chats for an intent breakdown.</p>}
    </> },
    { title: 'Which brands AI suggests', content: tests.length > 1 && scope
      ? <PromptMap results={tests} product={scope[1]} market={scope[2]} />
      : <p>No completed brand comparisons for this profile.</p> },
    { title: 'How shoppers use AI', content: <>
      <ShoppingSignals data={data} />
      {data.adoption.length > 0 && <Evidence lines={[...data.adoption, ...data.story.slice(1), ...data.gap.slice(1, 2)]} />}
    </> },
    { title: 'What helps shoppers decide', content: <>
      <DecisionGuide data={data} />
      {data.ecosystem.length > 0 && <Evidence lines={[...data.ecosystem, ...data.story.slice(0, 1)]} />}
    </> },
  ]
  return <article className="ap-panel-strong mx-auto max-w-5xl overflow-hidden font-ap-body text-ap-text">
    <header className="ap-surface-navy px-6 py-9 sm:px-11 sm:py-12">
      <p className="ap-label !text-white">AI industry intelligence · {market}</p>
      <h1 className="mt-3 font-ap-display text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-tight tracking-tight">{category}</h1>
      {(purchase || scope || intentRows.length > 0) && <div className="mt-5 grid gap-4 border-t border-white/20 pt-5 sm:grid-cols-3">
        {purchase && <div><strong className="text-2xl tabular-nums">{purchase[2]}</strong>
          <p className="text-sm">{typeof data.benchmark === 'string' ? data.benchmark : 'Historical category chats'} · all markets</p></div>}
        {intentRows.length > 0 && <div><strong className="text-2xl">{intentRows[0].label}</strong>
          <p className="text-sm">Most common shopping signal in the sample</p></div>}
        {scope && <div><strong className="text-2xl capitalize">{scope[1]}</strong>
          <p className="text-sm">Product tested · {scope[2]}</p></div>}
      </div>}
      {report.generatedAt && <p className="mt-5 text-xs">Prepared {report.generatedAt.slice(0, 10)}</p>}
    </header>
    <div className="px-5 sm:px-10">
      {sections.map(({ title, content }) => <section key={title} className="space-y-4 border-b border-ap-line py-8 sm:py-10">
        <h2 className="font-ap-display text-2xl font-semibold tracking-tight text-ap-ink">{title}</h2>
        {content}
      </section>)}
      {signedIn !== undefined && <div className="flex justify-center pt-6 print:hidden">
        <Link href={signedIn ? setup : '/signup?next=' + encodeURIComponent(setup)} className="ap-btn ap-btn-primary">
          {signedIn ? 'Continue to setup' : 'Create an account to get started'}
        </Link>
      </div>}
      {!isProfileBrief && <footer className="py-6 text-xs leading-5 text-ap-text-dim">Chat counts describe a historical sample. Model tests reflect one assistant’s answers. Survey results describe their stated audiences.</footer>}
    </div>
  </article>
}

function PromptMap({ results, product, market }: { results: string[]; product: string; market: string }) {
  const summary = results[0].match(/^(.+) appeared in (\d+) of (\d+) valid answers/)
  const instruction = results[1]?.startsWith('Model instruction — ') ? results[1].slice('Model instruction — '.length) : ''
  const missing = results.find(entry => entry.startsWith('Incomplete tests — '))?.slice('Incomplete tests — '.length)
  const tests = results.slice(instruction ? 2 : 1).filter(entry => !entry.startsWith('Incomplete tests — ')).map((entry) => {
    const [priority, ...rest] = entry.split(' — ')
    const raw = rest.join(' — ').replace(/\.$/, '')
    const saved = raw.match(/^Input: (\{.*\})\. Answer: (.*)$/)
    const answer = saved?.[2] ?? raw
    const brands = answer === 'no brands returned' ? [] : answer.split(',').map(item => item.trim()).filter(Boolean)
    return { priority, input: saved?.[1], answer, brands }
  })
  const target = summary?.[1]
  const keyFor = (name: string) => name.toLowerCase().trim()
  const names = new Map<string, string>()
  if (target) names.set(keyFor(target), target)
  for (const test of tests) {
    for (const name of test.brands) names.set(keyFor(name), name)
  }
  const rows = Array.from(names, ([key, name]) => {
    const hits = tests.map(test => test.brands.some(brand => keyFor(brand) === key))
    return { name, hits, count: hits.filter(Boolean).length, selected: key === keyFor(target ?? '') }
  }).sort((a, b) => Number(b.selected) - Number(a.selected) || b.count - a.count)
  const focus = rows.find(row => row.selected)
  const verified = focus && summary && focus.count === Number(summary[2]) && tests.length === Number(summary[3])
  return <div className="ap-panel overflow-hidden">
    <div className="ap-panel-muted p-4 sm:p-6">
      <p className="ap-label !text-ap-brand">Live AI prompt test · {product} · {market}</p>
      {verified && <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div><strong className="font-ap-display text-4xl font-semibold tracking-tight text-ap-brand-dark">{focus.count} / {tests.length}</strong>
          <p className="text-sm font-medium text-ap-ink">{focus.name} appeared in {focus.count} of {tests.length} answers</p>
        </div>
        <div className="flex gap-2" aria-hidden="true">{focus.hits.map((hit, i) =>
          <span key={i} className={`h-3 w-10 rounded-full ${hit ? 'bg-ap-brand' : 'bg-white'}`} />)}</div>
      </div>}
      <p className="mt-3 text-xs text-ap-text-dim">One model · The prompts omitted the brand name.</p>
      {missing && <p className="mt-2 text-sm font-medium text-ap-brand-dark">No valid answer for {missing}.</p>}
    </div>
    {tests.every(test => test.answer && test.priority) && <div className="overflow-x-auto">
      <table className="w-full table-fixed text-left text-xs sm:text-sm">
        <caption className="sr-only">Brands suggested for each shopping priority</caption>
        <thead><tr className="text-ap-text-dim">
          <th className="w-[35%] px-3 py-4 font-medium">Brand</th>
          {tests.map(({ priority }, i) => <th key={i} scope="col" className="px-1 py-4 text-center font-medium leading-4 [overflow-wrap:anywhere]">{priority}</th>)}
        </tr></thead>
        <tbody>{rows.map(row => <tr key={row.name} className={`border-t border-ap-line ${row.selected ? 'bg-ap-brand-soft text-ap-brand-dark' : ''}`}>
          <th scope="row" className="px-3 py-3 font-semibold leading-5 [overflow-wrap:anywhere]">{row.name}</th>
          {row.hits.map((hit, i) => <td key={i} className="text-center">
            <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${hit ? 'bg-ap-brand text-white' : 'text-ap-text-dim'}`} aria-hidden="true">{hit ? '✓' : '–'}</span>
            <span className="sr-only">{hit ? 'Suggested' : 'Omitted'}</span>
          </td>)}
        </tr>)}</tbody>
      </table>
    </div>}
    <details className="border-t border-ap-line p-4 text-sm">
      <summary className="cursor-pointer font-semibold text-ap-brand">View prompts and answers</summary>
      {instruction && <p className="mt-3 text-xs text-ap-text-dim [overflow-wrap:anywhere]">{instruction}</p>}
      {tests.map((test, i) => <div key={i} className="mt-3 border-t border-ap-line pt-3 [overflow-wrap:anywhere]">
        <strong>{test.priority}</strong>
        {test.input && <p>{test.input}</p>}
        <p>{test.answer}</p>
      </div>)}
      <p className="mt-3 text-xs text-ap-text-dim">{results[0]}</p>
    </details>
  </div>
}
