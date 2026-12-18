import type { Page } from '@playwright/test'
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

test('signed-out visitor lands on the public home page', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/home$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'AI agents are discovering businesses. Is yours ready?',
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
    const shadow = await page.locator(selector).first().evaluate((node) => {
      const value = getComputedStyle(node).boxShadow.toLowerCase().replace(/\s+/g, ' ')
      const visible = [...value.matchAll(/rgba?\([^)]*?(?:,\s*([\d.]+))?\)/g)].filter((match) => {
        const alpha = Number(match[1] ?? 1)
        return Number.isFinite(alpha) && alpha >= 0.1
      })
      return visible.length > 0 ? value : ''
    })
    expect(shadow, `${name} rendered a decorative shadow`).toBe('')
  }

  await expect(page.getByText('Draft is never live')).toBeVisible()
  await expect(page.getByText('unknown is never healthy')).toBeVisible()

  if (test.info().project.name === 'desktop') {
    const width = await page.evaluate(() => {
      const main = document.querySelector('main') as HTMLElement | null
      const container = document.querySelector('.ap-container') as HTMLElement | null
      return Math.max(main?.getBoundingClientRect().width ?? 0, container?.getBoundingClientRect().width ?? 0)
    })
    expect(width, 'desktop public shell is not wide enough').toBeGreaterThanOrEqual(1360)
  }
})
