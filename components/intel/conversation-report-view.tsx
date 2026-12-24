import type { HostedReport, HostedReportSection } from '@/lib/intelligence/types'

type BriefSection = { id: string; title: string; lines: string[] }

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

const unitLabels: Record<PlatformActivity['unit'], string> = {
  weekly_users: 'Weekly active people', weekly_prompts: 'Weekly prompts',
  monthly_users: 'Monthly active people', agent_request_share: 'Share of AI agent requests',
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
  return <div className="ap-panel-muted p-5 sm:p-7" aria-label={`Modeled daily scenario, ${displayCount(estimate.lower)} to ${displayCount(estimate.upper)} prompts per day`}>
    <p className="!mt-0 ap-label !text-ap-brand">Modeled daily scenario</p>
    <div className="mt-3 flex flex-wrap items-end gap-x-4 gap-y-1"><strong className="font-ap-display tabular-nums text-[clamp(2rem,5vw,3.5rem)] leading-none tracking-[-.06em] text-ap-brand-dark">{displayCount(estimate.value)}</strong><span className="pb-1 text-sm text-ap-brand-dark">prompts per day · modeled center</span></div>
    <p className="!mt-2 text-sm font-semibold text-ap-brand-dark">Range {displayCount(estimate.lower)}–{displayCount(estimate.upper)} per day</p>
    <div className="relative mt-5 h-4 rounded-full bg-white" role="img" aria-label={`Scenario range from ${displayCount(estimate.lower)} to ${displayCount(estimate.upper)}, central value ${displayCount(estimate.value)}`}>
      <div className="absolute inset-y-0 rounded-full bg-ap-brand" style={{ left: `${left}%`, right: '0%' }} />
      <div className="absolute -top-1 h-6 w-1 rounded-full bg-ap-ink" style={{ left: `${point}%` }} />
    </div>
    <div className="mt-2 flex justify-between text-xs text-ap-text-dim"><span>{displayCount(estimate.lower)}</span><span>{displayCount(estimate.upper)}</span></div>
    <p className="!mt-4 text-sm text-ap-text-dim">{estimate.platform} · {estimate.geography} · {estimate.asOf} anchor · {estimate.confidence} confidence</p>
    <p className="!mt-2 text-xs leading-5 text-ap-text-dim">Exploratory scenario · the range reflects uncertainty in category and market coverage.</p>
  </div>
}

function lines(section: HostedReportSection | undefined): string[] {
  if (!section || !Array.isArray(section.claims)) return []
  return section.claims.flatMap((claim) => claim && typeof claim === 'object' && !Array.isArray(claim)
    && 'text' in claim && typeof claim.text === 'string' ? [claim.text] : [])
}

function present(report: HostedReport) {
  const sections = report.legacySections ?? []
  const byId = (id: string) => lines(sections.find((section) => section.id === id))
  const category = report.industry ?? 'your category'
  const estimate = dailyScenario(sections.find((section) => section.id === 'industry_demand'))
  const activity = platformActivity(sections.find((section) => section.id === 'industry_demand'))
  const intent = byId('commercial_intent')
  const gap = byId('information_gap')
  const story = byId('category_story')
  const appendixSection = sections.find((section) => section.id === 'public_competitor_landscape')
  const appendix = lines(appendixSection)
  const groups: BriefSection[] = [
    { id: 'opportunity', title: 'The opportunity in AI conversations', lines: [] },
    { id: 'questions', title: 'What people ask', lines: [
      ...intent.slice(0, 2), ...byId('product_topics').slice(0, 1), ...byId('conversation_depth').slice(0, 1),
    ] },
    { id: 'decisions', title: 'Where decisions are made', lines: [
      ...gap.slice(0, 2), ...byId('ai_ecosystem').slice(0, 1),
    ] },
    { id: 'changes', title: 'AI adoption in this category', lines: [
      ...byId('industry_ai_adoption').slice(-2), ...gap.slice(1, 2),
    ] },
    { id: 'implications', title: 'Category implications', lines: [
      ...story.slice(0, 1), ...gap.slice(0, 1),
    ] },
  ]
  const intentMatch = intent[0]?.match(/Among ([\d,]+) short matching user messages, ([\d,]+) included recommendation wording, ([\d,]+) comparison wording and ([\d,]+) purchase or price wording/)
  const testTitle = typeof appendixSection?.title === 'string' ? appendixSection.title : ''
  const testScope = testTitle.match(/^AI suggestions for (.+) in (.+)$/)
  const exampleProduct = byId('product_topics')[0]?.match(/“([^”]+)”/)?.[1] ?? testScope?.[1] ?? category.toLowerCase()
  return { groups, category, activity, intentMatch, story, appendix, testScope, exampleProduct, estimate }
}

function SignalBar({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  return <div className="space-y-1.5">
    <div className="flex justify-between gap-3 text-[13px]"><span>{label}</span><strong>{value.toLocaleString('en-US')}</strong></div>
    <div className="h-2 overflow-hidden rounded-full bg-ap-brand-soft" role="img" aria-label={`${label}: ${value} of ${total} short messages`}>
      <div className={`h-full rounded-full ${color}`} style={{ width: `${100 * value / total}%` }} />
    </div>
  </div>
}

export function ConversationReportView({ report }: { report: HostedReport }) {
  const { groups, category, activity, intentMatch, story, appendix, testScope, exampleProduct, estimate } = present(report)
  const shortTotal = intentMatch ? Number(intentMatch[1].replaceAll(',', '')) : null
  const counts = intentMatch ? [Number(intentMatch[2].replaceAll(',', '')), Number(intentMatch[3].replaceAll(',', '')), Number(intentMatch[4].replaceAll(',', ''))] : null
  const openers: Record<string, string> = {
    opportunity: `See the scale of AI activity, then explore a category scenario for ${category.toLowerCase()}. Each figure keeps its own unit and time period.`,
    questions: 'The wording of a question shows what a shopper needs next. Recommendation, comparison and price signals reveal different stages of that decision.',
    decisions: 'Which brands made the shortlist as the shopper’s priorities changed?',
    changes: 'AI shopping studies show where people already use assistants to evaluate choices. Each survey describes its own audience and period.',
    implications: `For a business in ${category.toLowerCase()}, the next move is to test the questions that matter most to its customers.`,
  }
  return <article className="mx-auto max-w-5xl overflow-hidden ap-panel-strong font-ap-body text-ap-text">
    <header className="ap-surface-navy px-6 py-9 text-white sm:px-11 sm:py-12">
      <p className="ap-label !text-white">AI industry intelligence · {report.geography?.replaceAll('_', ' ') ?? 'Your market'}</p>
      <h1 className="mt-4 max-w-[17ch] font-ap-display text-[clamp(2.2rem,5vw,3.8rem)] font-semibold leading-[1.06] tracking-[-.05em]">How AI conversations shape {category.toLowerCase()} discovery</h1>
      <p className="mt-5 max-w-2xl text-[15px] leading-7 text-white">A focused look at the questions people bring to AI, where answers shape choices, and what to test next.</p>
      {report.generatedAt && <p className="mt-5 text-xs text-white">Prepared {report.generatedAt.slice(0, 10)}</p>}
    </header>
    <div className="px-6 sm:px-11">
      {groups.map((group, index) => <section key={group.id} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 border-b border-ap-line py-9 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-9 sm:py-11">
        <div><span className="text-xs font-bold text-ap-brand">0{index + 1} / 05</span><h2 className="mt-2 font-ap-display text-xl font-semibold leading-tight tracking-tight">{group.title}</h2></div>
        <div className="min-w-0 space-y-4 text-[15px] leading-7 text-ap-text-dim">
          <p className="font-medium text-ap-brand-dark">{openers[group.id]}</p>
          {group.id === 'opportunity' && estimate && <ScenarioGraphic estimate={estimate} />}
          {group.id === 'opportunity' && activity.length > 0 && <div className="grid gap-3 sm:grid-cols-2" aria-label="Platform activity with separate units">
            {activity.map((item, i) => <div key={`${item.platform}-${item.unit}-${i}`} className="ap-panel p-5">
              <div className="flex items-center justify-between gap-2"><span className="ap-label !text-ap-brand">{item.platform}</span><span className="text-xs text-ap-text-dim">{item.period}</span></div>
              <strong className="mt-3 block font-ap-display tabular-nums text-[clamp(1.8rem,4vw,2.5rem)] leading-none tracking-tight text-ap-brand-dark">{item.display}</strong>
              <span className="mt-2 block text-sm font-semibold text-ap-ink">{unitLabels[item.unit]}</span>
              <p className="!mt-2 text-xs leading-5 text-ap-text-dim">{item.scope} · {item.geography}</p>
              <p className="!mt-1 text-xs leading-5 text-ap-text-dim">{item.label}</p>
            </div>)}
          </div>}
          {group.id === 'opportunity' && activity.length === 0 && !estimate && <div className="ap-panel p-5 text-sm">A current category estimate is unavailable for this profile.</div>}
          {group.id === 'implications' && story[0] && <p className="rounded-[var(--ap-radius)] bg-ap-brand-soft px-5 py-4 font-medium text-ap-brand-dark">{story[0]}</p>}
          {group.id === 'questions' && counts && shortTotal && <div className="space-y-3 ap-panel p-5">
            <p className="mb-3 text-sm font-semibold text-ap-ink">Signals in {shortTotal.toLocaleString('en-US')} short matching messages</p>
            <SignalBar label="Recommendations" value={counts[0]} total={shortTotal} color="bg-ap-brand" />
            <SignalBar label="Comparisons" value={counts[1]} total={shortTotal} color="bg-ap-brand-dark" />
            <SignalBar label="Price or purchase" value={counts[2]} total={shortTotal} color="bg-warning" />
            <p className="!mt-3 text-xs text-ap-text-dim">Keyword signals can overlap. Bars share the same denominator.</p>
          </div>}
          {group.id === 'questions' && <div className="ap-panel-muted p-5">
            <p className="!mt-0 text-sm font-semibold text-ap-ink">Question patterns to test</p>
            <div className="grid gap-2 sm:grid-cols-3">{[
              `Which ${exampleProduct} should I choose?`,
              `Which alternatives to ${exampleProduct} should I compare?`,
              'What fits my budget?',
            ].map((question, i) => <div key={question} className="rounded-[var(--ap-radius)] bg-white p-4 text-sm"><span className="mb-2 block text-xs font-bold text-ap-brand">0{i + 1}</span>“{question}”</div>)}</div>
            <p className="text-xs text-ap-text-dim">Illustrative test questions based on measured intent signals. They are not quotations from shoppers.</p>
          </div>}
          {group.id === 'changes' && <div className="grid gap-3 sm:grid-cols-2">{group.lines.map((line, i) => <div key={i} className="ap-panel p-5"><span className="ap-label !text-ap-brand">Signal {i + 1}</span><p className="!mb-0 mt-3 text-sm leading-6">{line}</p></div>)}</div>}
          {group.id === 'implications' && <div className="grid gap-3 sm:grid-cols-2">{group.lines.filter((line) => line !== story[0]).map((line, i) => <div key={i} className="ap-panel p-5"><span className="ap-label !text-ap-brand">Opportunity {i + 1}</span><p className="!mb-0 mt-3 text-sm leading-6">{line}</p></div>)}</div>}
          {group.id === 'decisions' && appendix.length > 1 && testScope &&
            <PromptMap results={appendix} product={testScope[1]} market={testScope[2]} />}
          {group.lines.length === 0 && group.id !== 'opportunity' && <p>There is not enough category-specific evidence to draw a conclusion for this part of the report yet.</p>}
        </div>
      </section>)}
      <footer className="py-7 text-xs leading-5 text-ap-text-dim">{report.limitations.filter((value): value is string => typeof value === 'string' && !value.startsWith('Reading activity and breakout searches')).slice(0, 2).join(' ')}</footer>
    </div>
  </article>
}
function PromptMap({ results, product, market }: { results: string[]; product: string; market: string }) {
  const summary = results[0].match(/^(.+) appeared in (\d+) of (\d+) valid answers/)
  const instruction = results[1]?.startsWith('Model instruction — ') ? results[1].slice('Model instruction — '.length) : ''
  const tests = results.slice(instruction ? 2 : 1).map((entry) => {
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
