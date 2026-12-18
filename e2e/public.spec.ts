import type { Locator, Page } from '@playwright/test'
import { expect, test } from './fixtures'
import { BLOCKER_CODES, blockedReason } from './blockers'

/**
 * These checks need no tenant and create no rows. They are safe to run against
 * a local or dedicated non-production origin under E2E_LIVE_READ_ONLY.
 */
async function continueTo(page: Page, target: number): Promise<void> {
  for (let step = 0; step < target; step += 1) {
    await page.getByRole('button', { name: 'Continue' }).click()
  }
}

async function chooseFamily(page: Page): Promise<void> {
  await page.locator('#industry-family').click()
  await page.getByRole('option', { name: 'Retail & E-commerce' }).click()
}

function skipMissing(condition: boolean, code: string, detail: string): void {
  if (condition) test.skip(true, blockedReason(test.info().title, code, detail))
}

async function isInFinalState(locator: Locator): Promise<boolean> {
  return locator.evaluate((node) => {
    const style = getComputedStyle(node)
    const transform = style.transform
    const still = transform === 'none' || transform === 'matrix(1, 0, 0, 1, 0, 0)'
    return style.opacity === '1' && still && (style.clipPath === 'none' || style.clipPath === '')
  })
}

function hasDecorativeShadow(value: string): boolean {
  const normalized = value.toLowerCase().replace(/\s+/g, ' ')
  return normalized.split(/,(?![^(]*\))/).some((part) => {
    const lengths = part.match(/-?\d+(?:\.\d+)?px/g) ?? []
    const [x = '0px', y = '0px', blur = '0px', spread = '0px'] = lengths
    // A Tailwind ring is a 1px spread with no offset or blur: a state marker,
    // not a decorative shadow.
    if (
      parseFloat(x) === 0 &&
      parseFloat(y) === 0 &&
      parseFloat(blur) === 0 &&
      parseFloat(spread) <= 2
    ) {
      return false
    }
    const alpha = part.match(/rgba?\([^)]*?(?:,\s*([\d.]+))?\)/)?.[1]
    return alpha === undefined || Number(alpha) >= 0.1
  })
}

test('signed-out visitor lands on the public home page', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/home$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Your business should be accessible to AI agents. On your terms.',
  )
})

test('public pages carry no removed pilot or fee surface', async ({ page }) => {
  await page.goto('/home')
  await expect(page.locator('#faq')).toHaveCount(1)
  await expect(page.getByText(/request a pilot/i)).toHaveCount(0)
  await expect(page.getByText(/founding pilot/i)).toHaveCount(0)
  await expect(page.getByText(/₹0|no agentport fee/i)).toHaveCount(0)
})

test('intelligence form validates and uses the shared custom dropdown', async ({ page }) => {
  await page.goto('/intelligence')
  await expect(page.locator('form')).not.toHaveAttribute('method', 'GET')
  await expect(page.getByText('Question 01 of 3')).toBeVisible()

  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page).toHaveURL(/\/intelligence$/)
  await expect(page.locator('form p[role="alert"]')).toContainText('Choose a family or type your industry')

  await chooseFamily(page)
  await expect(page.locator('#industry')).toHaveValue('Retail & E-commerce')
  await expect(page.locator('#sub-industry')).toBeEnabled()
})

test('a lower custom dropdown stays open after its own opening scroll', async ({ page }) => {
  await page.goto('/intelligence')
  await chooseFamily(page)
  await continueTo(page, 1)
  await expect(page.getByText('Question 02 of 3')).toBeVisible()
  await expect(page.locator('#customer-segment')).toBeVisible()
  await page.locator('#customer-segment').scrollIntoViewIfNeeded()
  await page.locator('#customer-segment').click()
  await expect(page.getByRole('listbox')).toBeVisible()
  await expect(page.getByRole('option', { name: 'Consumers' })).toBeVisible()
  await page.getByRole('option', { name: 'Consumers' }).click()
  await expect(page.locator('#customer-segment')).toContainText('Consumers')
})

test('public answer handoff creates a real hosted research request', async ({ page }) => {
  skipMissing(
    process.env.E2E_HOSTED_INTELLIGENCE_CONTRACT !== 'delivered' ||
      process.env.E2E_FIXTURE_RESET_CONTRACT !== 'delivered',
    process.env.E2E_FIXTURE_RESET_CONTRACT !== 'delivered'
      ? BLOCKER_CODES.noFixtureReset
      : BLOCKER_CODES.noHostedIntelligenceLive,
    'A live hosted contract and a durable-row reset contract are required before creating a real request.',
  )
  await page.goto('/intelligence')
  await chooseFamily(page)
  await page.locator('#geography').fill('India')
  // The research scope is derived from the answers; there is no separate
  // research-category question to answer. Wait for the hosted taxonomy to
  // resolve before submitting.
  await expect(page.getByText('Research scope')).toBeVisible()
  await expect(page.getByText('Retail and E-commerce')).toBeVisible()
  // The company field lives on step 2 of a zero-indexed form; advance to it
  // before filling, then advance to the final question.
  await continueTo(page, 1)
  await page.locator('#company-name').fill('Test Company')
  await continueTo(page, 1)
  await expect(page.getByText('Question 03 of 3')).toBeVisible()
  await page.getByRole('button', { name: 'Run hosted research' }).click()
  await page.waitForURL((url) => url.pathname === '/intelligence/report' && url.searchParams.has('requestId'), {
    waitUntil: 'commit',
  })
  const url = new URL(page.url())
  expect(url.searchParams.get('companyName')).toBe('Test Company')
  expect(url.searchParams.get('industry')).toBe('Retail & E-commerce')
})

test('fictional sample is labelled and contains no live claim', async ({ page }) => {
  await page.goto('/intelligence/report?sample=1')
  await expect(page.getByText('Every figure on this page is invented.')).toBeVisible()
  await expect(page.getByText('Use this only to review the layout.')).toBeVisible()
  await expect(page.getByText(/request a pilot/i)).toHaveCount(0)
})

test('public pages do not overflow the viewport', async ({ page }) => {
  for (const path of ['/home', '/intelligence', '/intelligence/report?sample=1']) {
    await page.goto(path)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow, `${path} overflowed by ${overflow}px`).toBeLessThanOrEqual(2)
  }
})

test('public shell renders wide, ivory and shadow-free while keeping honesty visible', async ({ page }) => {
  // Rebuilt CSS is served by the local dev server; after applying the redesign,
  // a production build needs a server restart before this visual check is green.
  if (test.info().project.name === 'desktop') {
    await page.setViewportSize({ width: 1600, height: 900 })
  }
  await page.goto('/home')

  await expect(page.locator('[data-public]')).toHaveCount(1)

  const ivory = await page.locator('[data-public]').evaluate((element) => {
    let cursor: HTMLElement | null = element as HTMLElement
    while (cursor) {
      const match = getComputedStyle(cursor).backgroundColor.match(/\d+(?:\.\d+)?/g)
      if (match && Number(match[3] ?? 1) > 0.5) return match.slice(0, 3).map(Number)
      cursor = cursor.parentElement
    }
    return []
  })
  expect(ivory.length, 'public root has no opaque background').toBe(3)
  for (const channel of ivory) {
    expect(channel).toBeGreaterThanOrEqual(238)
    expect(channel).toBeLessThanOrEqual(255)
  }

  const representative = [
    { selector: 'header a[href="/home"]', name: 'header logo' },
    { selector: 'header summary', name: 'mobile menu' },
    { selector: 'header a[href="/intelligence"]', name: 'navigation CTA' },
    { selector: 'a:has-text("Get your Industry Intelligence Report")', name: 'hero CTA' },
    { selector: 'section[id="actions"] [class*="rounded-"]', name: 'representative card' },
  ]
  for (const { selector, name } of representative) {
    const shadow = await page.locator(selector).first().evaluate((node) => getComputedStyle(node).boxShadow)
    expect(hasDecorativeShadow(shadow), `${name} rendered a decorative shadow`).toBe(false)
  }

  await expect(page.getByText('Draft is never live').first()).toBeVisible()
  await expect(page.getByText('unknown is never healthy').first()).toBeVisible()

  if (test.info().project.name === 'desktop') {
    const width = await page.evaluate(() => {
      const main = document.querySelector('main') as HTMLElement | null
      const container = document.querySelector('.ap-container') as HTMLElement | null
      return Math.max(main?.getBoundingClientRect().width ?? 0, container?.getBoundingClientRect().width ?? 0)
    })
    expect(width, 'desktop public shell is not wide enough').toBeGreaterThanOrEqual(1360)
  }
})

test('reduced motion renders final, visible marketing content', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/home')

  await expect(page.locator('html')).not.toHaveClass(/reveal-ready/)
  for (const selector of [
    '[data-reveal]',
    '[data-reveal-variant="headline"]',
    '[data-reveal-stagger] > *',
  ]) {
    const nodes = page.locator(selector)
    expect(await nodes.count(), `${selector} is not mounted`).toBeGreaterThan(0)
    expect(await isInFinalState(nodes.first()), `${selector} stayed hidden`).toBe(true)
  }
})

test('keyboard focus reveals a control without scrolling it into view', async ({ page }) => {
  // The suite defaults to reduced motion, where reveal-ready is intentionally
  // absent. Opt in here to exercise the focus path itself.
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/home')
  await expect(page.locator('html')).toHaveClass(/reveal-ready/)
  // Effects must have run before a focusin can be observed. A hero group in
  // the first viewport is the earliest reliable signal that hydration finished.
  await expect(page.locator('[data-reveal].is-visible').first()).toBeVisible()

  const summary = page.locator('#faq summary').nth(1)
  await summary.evaluate((node) => node.focus({ preventScroll: true }))
  const revealed = await summary.evaluate((node) => {
    let cursor: HTMLElement | null = node as HTMLElement
    while (cursor) {
      if (
        cursor.matches(
          '[data-reveal], [data-reveal-variant], [data-reveal-stagger], [data-reveal-bar]',
        )
      ) {
        return cursor.classList.contains('is-visible')
      }
      cursor = cursor.parentElement
    }
    return false
  })
  expect(revealed, 'focused control stayed inside an unrevealed group').toBe(true)
  await expect(summary).toBeVisible()
})

test('workflow and analytics controls stay explicit and invent no metric', async ({ page }) => {
  await page.goto('/home')

  const workflow = page.locator('#retrieval')
  const step = workflow.getByRole('button', { name: /Expose capabilities/ })
  await step.click()
  await expect(step).toHaveAttribute('aria-pressed', 'true')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2))
  await expect(step).toHaveAttribute('aria-pressed', 'true')
  await expect(workflow.getByText('Capability configuration')).toBeVisible()

  const analytics = page.locator('#analytics')
  await analytics.getByRole('button', { name: '26w', exact: true }).click()
  await analytics.getByRole('button', { name: 'Outcomes', exact: true }).click()
  await expect(analytics.getByRole('button', { name: '26w', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(analytics.getByRole('button', { name: 'Outcomes', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(analytics.getByText('Last 26 weeks')).toBeVisible()
  await expect(analytics.getByText('Outcome breakdown', { exact: true })).toBeVisible()
  await expect(analytics.getByText('No data yet')).toHaveCount(6)
  await expect(analytics.getByText('No decisions yet')).toHaveCount(3)
  await expect(analytics).not.toContainText(/\b\d{1,3}%\b/)
  await expect(analytics).not.toContainText(/\b\d+\s+(?:requests?|calls?|events?|agents?)\b/i)
})

test('FAQ accordion works with native Enter and Space keys', async ({ page }) => {
  await page.goto('/home')
  const items = page.locator('#faq details[name="agentport-faq"]')

  await expect(items.nth(0)).toHaveAttribute('open', '')
  await expect(items.nth(1)).not.toHaveAttribute('open', '')

  await items.nth(1).locator('summary').focus()
  await page.keyboard.press('Enter')
  await expect(items.nth(1)).toHaveAttribute('open', '')
  await expect(items.nth(0)).not.toHaveAttribute('open', '')

  await items.nth(2).locator('summary').focus()
  await page.keyboard.press('Space')
  await expect(items.nth(2)).toHaveAttribute('open', '')
  await expect(items.nth(1)).not.toHaveAttribute('open', '')
})
