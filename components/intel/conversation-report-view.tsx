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
  return <div className="rounded-[24px] border border-[#BFD9D0] bg-[#F0F7F4] p-5 sm:p-7" aria-label={`Modeled daily scenario, ${displayCount(estimate.lower)} to ${displayCount(estimate.upper)} prompts per day`}>
    <p className="!mt-0 text-xs font-bold uppercase tracking-[.13em] text-[#007360]">Modeled daily scenario</p>
    <div className="mt-3 flex flex-wrap items-end gap-x-4 gap-y-1"><strong className="text-[clamp(2rem,5vw,3.5rem)] leading-none tracking-[-.06em] text-[#16493E]">{displayCount(estimate.value)}</strong><span className="pb-1 text-sm text-[#48645E]">prompts per day · modeled center</span></div>
    <p className="!mt-2 text-sm font-semibold text-[#16493E]">Range {displayCount(estimate.lower)}–{displayCount(estimate.upper)} per day</p>
    <div className="relative mt-5 h-4 rounded-full bg-[#D6E8DE]" role="img" aria-label={`Scenario range from ${displayCount(estimate.lower)} to ${displayCount(estimate.upper)}, central value ${displayCount(estimate.value)}`}>
      <div className="absolute inset-y-0 rounded-full bg-[#65B39A]" style={{ left: `${left}%`, right: '0%' }} />
      <div className="absolute -top-1 h-6 w-1 rounded-full bg-[#073F38]" style={{ left: `${point}%` }} />
    </div>
    <div className="mt-2 flex justify-between text-xs text-[#5D7379]"><span>{displayCount(estimate.lower)}</span><span>{displayCount(estimate.upper)}</span></div>
    <p className="!mt-4 text-sm text-[#344B54]">{estimate.platform} · {estimate.geography} · {estimate.asOf} anchor · {estimate.confidence} confidence</p>
    <p className="!mt-2 text-xs leading-5 text-[#5D7379]">Exploratory scenario · the range reflects uncertainty in category and market coverage.</p>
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
    <div className="h-2 overflow-hidden rounded-full bg-[#E8EEEB]" role="img" aria-label={`${label}: ${value} of ${total} short messages`}>
      <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.max(2, 100 * value / total)}%` }} />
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
    decisions: 'An AI answer can become the shortlist itself. The useful test is whether it explains the trade-offs well enough for a shopper to choose.',
    changes: 'AI shopping studies show where people already use assistants to evaluate choices. Each survey describes its own audience and period.',
    implications: `For a business in ${category.toLowerCase()}, the next move is to test the questions that matter most to its customers.`,
  }
  return <article className="mx-auto max-w-5xl overflow-hidden rounded-[28px] bg-white text-[#172D39] shadow-[0_20px_70px_rgba(18,51,45,.07)] print:shadow-none">
    <header className="bg-[#073F38] px-6 py-9 text-white sm:px-11 sm:py-12">
      <p className="text-[11px] font-bold uppercase tracking-[.18em] text-[#9FE4CC]">AI industry intelligence · {report.geography?.replaceAll('_', ' ') ?? 'Your market'}</p>
      <h1 className="mt-4 max-w-[17ch] font-ap-display text-[clamp(2.2rem,5vw,3.8rem)] font-semibold leading-[1.06] tracking-[-.05em]">How AI conversations shape {category.toLowerCase()} discovery</h1>
      <p className="mt-5 max-w-2xl text-[15px] leading-7 text-[#D5E9E2]">A focused look at the questions people bring to AI, where answers shape choices, and what to test next.</p>
      {report.generatedAt && <p className="mt-5 text-xs text-[#BAD5CD]">Prepared {report.generatedAt.slice(0, 10)}</p>}
      <div className="mt-9 flex flex-wrap gap-2 text-xs font-semibold text-[#D5E9E2]"><span className="rounded-full border border-white/25 px-3 py-1.5">5 visual chapters</span><span className="rounded-full border border-white/25 px-3 py-1.5">Category signals</span><span className="rounded-full border border-white/25 px-3 py-1.5">Saved AI prompt tests</span></div>
    </header>
    <div className="px-6 sm:px-11">
      {groups.map((group, index) => <section key={group.id} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 border-b border-[#DAE5E1] py-9 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-9 sm:py-11">
        <div><span className="text-xs font-bold text-[#007360]">0{index + 1} / 05</span><h2 className="mt-2 text-xl font-semibold leading-tight tracking-tight">{group.title}</h2></div>
        <div className="min-w-0 space-y-4 text-[15px] leading-7 text-[#344B54]">
          <p className="font-medium text-[#183D38]">{openers[group.id]}</p>
          {group.id === 'opportunity' && estimate && <ScenarioGraphic estimate={estimate} />}
          {group.id === 'opportunity' && activity.length > 0 && <div className="grid gap-3 sm:grid-cols-2" aria-label="Platform activity with separate units">
            {activity.map((item, i) => <div key={`${item.platform}-${item.unit}-${i}`} className="rounded-2xl border border-[#DAE5E1] bg-[#F7FAF8] p-5">
              <div className="flex items-center justify-between gap-2"><span className="text-xs font-bold uppercase tracking-wide text-[#007360]">{item.platform}</span><span className="text-xs text-[#5D7379]">{item.period}</span></div>
              <strong className="mt-3 block text-[clamp(1.8rem,4vw,2.5rem)] leading-none tracking-tight text-[#16493E]">{item.display}</strong>
              <span className="mt-2 block text-sm font-semibold text-[#172D39]">{unitLabels[item.unit]}</span>
              <p className="!mt-2 text-xs leading-5 text-[#5D7379]">{item.scope} · {item.geography}</p>
              <p className="!mt-1 text-xs leading-5 text-[#5D7379]">{item.label}</p>
            </div>)}
          </div>}
          {group.id === 'opportunity' && activity.length === 0 && !estimate && <div className="rounded-2xl border border-[#DAE5E1] bg-[#F7FAF8] p-5 text-sm">A current category estimate is unavailable for this profile.</div>}
          {group.id === 'implications' && story[0] && <p className="rounded-xl bg-[#ECF6F1] px-5 py-4 font-medium text-[#16493E]">{story[0]}</p>}
          {group.id === 'questions' && counts && shortTotal && <div className="space-y-3 rounded-2xl border border-[#DAE5E1] p-5">
            <p className="mb-3 text-sm font-semibold text-[#172D39]">Signals in {shortTotal.toLocaleString('en-US')} short matching messages</p>
            <SignalBar label="Recommendations" value={counts[0]} total={shortTotal} color="bg-[#007967]" />
            <SignalBar label="Comparisons" value={counts[1]} total={shortTotal} color="bg-[#4F99B7]" />
            <SignalBar label="Price or purchase" value={counts[2]} total={shortTotal} color="bg-[#B58143]" />
            <p className="!mt-3 text-xs text-[#5D7379]">Keyword signals can overlap. Bars share the same denominator.</p>
          </div>}
          {group.id === 'questions' && <div className="rounded-2xl bg-[#F4F7F6] p-5">
            <p className="!mt-0 text-sm font-semibold text-[#172D39]">Question patterns to test</p>
            <div className="grid gap-2 sm:grid-cols-3">{[
              `Which ${exampleProduct} should I choose?`,
              `Which alternatives to ${exampleProduct} should I compare?`,
              'What fits my budget?',
            ].map((question, i) => <div key={question} className="rounded-xl bg-white p-4 text-sm"><span className="mb-2 block text-xs font-bold text-[#007360]">0{i + 1}</span>“{question}”</div>)}</div>
            <p className="text-xs text-[#5D7379]">Illustrative test questions based on measured intent signals. They are not quotations from shoppers.</p>
          </div>}
          {group.id === 'changes' && <div className="grid gap-3 sm:grid-cols-2">{group.lines.map((line, i) => <div key={i} className="rounded-2xl border border-[#DAE5E1] bg-[#F7FAF8] p-5"><span className="text-xs font-bold uppercase tracking-wide text-[#007360]">Signal {i + 1}</span><p className="!mb-0 mt-3 text-sm leading-6">{line}</p></div>)}</div>}
          {group.id === 'implications' && <div className="grid gap-3 sm:grid-cols-2">{group.lines.filter((line) => line !== story[0]).map((line, i) => <div key={i} className="rounded-2xl border border-[#DAE5E1] p-5"><span className="text-xs font-bold uppercase tracking-wide text-[#007360]">Opportunity {i + 1}</span><p className="!mb-0 mt-3 text-sm leading-6">{line}</p></div>)}</div>}
          {group.id === 'decisions' && appendix.length > 1 && testScope && <div className="mt-7 min-w-0 rounded-2xl border border-[#BFD9D0] bg-[#F3F9F6] p-5 sm:p-6">
            <p className="!mt-0 text-xs font-bold uppercase tracking-[.12em] text-[#007360]">Live AI prompt test</p>
            <h3 className="mt-1 text-lg font-semibold text-[#172D39]">What the model suggested</h3>
            <p className="text-sm">We asked one model to suggest up to five brands for a shopper. The brand being assessed was omitted from the prompt.</p>
            <div className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
              <div><span className="block text-xs text-[#5D7379]">Category</span><strong>{category}</strong></div>
              <div><span className="block text-xs text-[#5D7379]">Product</span><strong>{testScope[1]}</strong></div>
              <div><span className="block text-xs text-[#5D7379]">Market</span><strong>{testScope[2]}</strong></div>
            </div>
            {appendix[1]?.startsWith('Model instruction — ') && <p className="mt-5 break-words text-xs text-[#5D7379]">Instruction sent to the model: {appendix[1].slice('Model instruction — '.length)}</p>}
            <div className="mt-4 space-y-2">
              {appendix.slice(appendix[1]?.startsWith('Model instruction — ') ? 2 : 1).map((result, i) => {
                const [priority, raw] = result.replace(/\.$/, '').split(' — ')
                const inputMatch = raw?.match(/^Input: (\{.*\})\. Answer: (.*)$/)
                return <div key={i} className="min-w-0 rounded-xl bg-white p-4">
                  <p className="!my-0 text-xs font-semibold uppercase tracking-wide text-[#007360]">Prompt {i + 1} · {priority}</p>
                  {inputMatch ? <p className="!mt-1 break-all text-sm text-[#172D39]"><strong>Exact input</strong> · {inputMatch[1]}</p>
                    : <p className="!mt-1 text-sm text-[#5D7379]">Shopping priority: {priority}. The exact saved input is unavailable for this earlier run.</p>}
                  <p className="!mb-0 break-words text-sm"><strong>Model answer</strong> · {inputMatch ? inputMatch[2] : raw ?? result}</p>
                </div>
              })}
            </div>
            <p className="text-sm font-medium text-[#16493E]">{appendix[0]}</p>
            <p className="text-xs text-[#5D7379]">These tests show one model’s answers at one point in time. They do not measure how often real shoppers see a brand.</p>
          </div>}
          {group.lines.length === 0 && group.id !== 'opportunity' && <p>There is not enough category-specific evidence to draw a conclusion for this part of the report yet.</p>}
        </div>
      </section>)}
      <footer className="py-7 text-xs leading-5 text-[#61747A]">{report.limitations.filter((value): value is string => typeof value === 'string' && !value.startsWith('Reading activity and breakout searches')).slice(0, 2).join(' ')}</footer>
    </div>
  </article>
}
