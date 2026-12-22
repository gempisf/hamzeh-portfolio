import { existsSync, readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { test, expect } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { profile } from '../src/content/profile.ts'
import { projectCatalog, projectPath, projects } from '../src/content/projects.ts'
import { ridge, summit } from '../src/content/ridge.ts'
import { urls } from '../src/urls.ts'

const routes = ['./', ...projects.map(projectPath)]
const resume = 'public/' + profile.resume

for (const route of routes) {
  test(`resume download on ${route}`, async ({ page, baseURL }) => {
    if (route !== './') await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(route)
    const link = page.getByRole('link', { name: /download resume/i })
    if (!existsSync(resume)) {
      await expect(link).toHaveCount(0)
      return
    }

    const expected = readFileSync(resume)
    const url = new URL(profile.resume, baseURL).href
    const response = await page.request.get(url)
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('application/pdf')
    const pending = page.waitForEvent('download')
    await link.click()
    const file = await pending
    expect(file.url()).toBe(url)
    expect(file.suggestedFilename()).toBe(basename(resume))
    expect(readFileSync(await file.path()).equals(expected)).toBe(true)
    expect(page.url()).toBe(new URL(route, baseURL).href)
  })

  test(`responsive layout and accessibility on ${route}`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    page.on('response', (res) => {
      if (res.status() >= 400) errors.push(res.url())
    })

    await page.goto(route)
    await page.evaluate(() => document.fonts.ready)
    for (const image of await page.locator('img').all()) {
      await image.scrollIntoViewIfNeeded()
      await image.evaluate((img: HTMLImageElement) => img.decode())
    }
    for (const width of [320, 360, 390, 412, 768, 844, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: width === 844 ? 390 : 900 })
      const clipped = await page.evaluate(() => {
        const out = [
          ...document.querySelectorAll('a, h1, h2, h3, p, dd, figcaption, li, .preview'),
        ].filter((el) => {
          const { left, right } = el.getBoundingClientRect()
          return left < -1 || right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 1
        })
        return [
          document.documentElement.scrollWidth - innerWidth,
          ...out.map((el) => el.textContent),
        ]
      })
      expect(clipped, `at ${width}px`).toEqual([0])
      if (width === 390 || width === 1440) {
        const result = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze()
        expect(result.violations).toEqual([])
      }
    }
    expect(errors).toEqual([])
  })
}

test('keyboard access, navigation and contact destinations', async ({ page }) => {
  await page.goto('./')
  await page.keyboard.press('Tab')
  await expect(page.getByText('Skip to content')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByText('View my work')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#work')).toBeInViewport()
  for (const id of ['about', 'contact', 'work']) {
    await page.locator(`nav a[href="#${id}"]`).click()
    await expect(page.locator(`#${id}`)).toBeInViewport()
  }
  await page.getByRole('link', { name: 'Get in touch' }).click()
  await expect(page.locator('#contact')).toBeInViewport()
  await expect(page.getByText(profile.email)).toHaveAttribute('href', 'mailto:' + profile.email)
  for (const [name, url] of Object.entries(profile.links)) {
    await expect(page.getByRole('link', { name })).toHaveAttribute('href', url)
  }
  await page.getByText('Back to top').click()
  await expect(page.locator('#top')).toBeInViewport()
})

test('only published projects are linked and survive a direct refresh', async ({
  page,
  baseURL,
}) => {
  await page.goto('./')
  await expect(page.locator('#work article')).toHaveCount(projects.length)
  for (const project of projects) {
    await page.getByRole('link', { name: `Read case study about ${project.title}` }).click()
    await expect(page).toHaveURL(new URL(projectPath(project), baseURL).href)
    expect((await page.reload())?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(project.title)
    await page.getByText('Selected work').click()
    await expect(page.locator('#work')).toBeInViewport()
  }
  for (const draft of projectCatalog.filter((project) => !project.published)) {
    await expect(page.locator('body')).not.toContainText(draft.title)
    expect((await page.request.get(projectPath(draft))).status()).toBe(404)
  }
})

test('search metadata uses the configured production address', async ({ page }) => {
  const { siteUrl } = urls('production')
  const robots = await (await page.request.get('robots.txt')).text()
  const sitemap = siteUrl ? await (await page.request.get('sitemap.xml')).text() : ''
  if (siteUrl) expect(robots).toContain('Sitemap: ' + siteUrl + 'sitemap.xml')
  for (const route of routes) {
    await page.goto(route)
    await expect(page).toHaveTitle(new RegExp(profile.name))
    const link = page.locator('link[rel="canonical"]')
    if (siteUrl) {
      const url = new URL(route, siteUrl).href
      await expect(link).toHaveAttribute('href', url)
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', url)
      expect(sitemap).toContain(`<loc>${url}</loc>`)
    } else {
      await expect(link).toHaveCount(0)
    }
  }
})

const screens = ['dashboard', 'receiving', 'receipt', 'inventory', 'orders']
const warehousePath = 'work/warehouse-management-system/'

test('housing follows the warehouse and links to the live demo on both pages', async ({
  page,
  baseURL,
}) => {
  const title = 'Housing Cooperative Website'
  const demo = page.getByRole('link', { name: `View live demo of ${title}` })
  const url = 'https://housing-cooperative.pages.dev'
  await page.goto('./')
  await expect(page.locator('#work article h3').first()).toHaveText('Warehouse Management System')
  const entry = page.locator('#work article').nth(1)
  await expect(entry.getByRole('heading')).toHaveText(title)
  await expect(entry.locator('img')).toHaveAttribute(
    'src',
    new URL('images/housing/home.webp', baseURL).pathname,
  )
  const study = entry.getByRole('link', { name: /Read case study/ })
  await study.focus()
  await page.keyboard.press('Tab')
  await expect(demo).toBeFocused()
  await expect(demo).toHaveAttribute('href', url)
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(new URL('work/housing-cooperative/', baseURL).href)
  await page.getByRole('link', { name: 'Selected work' }).focus()
  await page.keyboard.press('Tab')
  await expect(demo).toBeFocused()
  await expect(demo).toHaveAttribute('href', url)
  await expect(demo).toHaveCSS('outline-style', 'solid')
  await expect(page).toHaveTitle(`${title} | ${profile.name}`)
  const { siteUrl } = urls('production')
  if (siteUrl) {
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      siteUrl + 'images/housing/home.webp',
    )
  }
})

test('housing walkthrough preserves the approved files and proportions', async ({
  page,
  baseURL,
}) => {
  await page.goto('work/housing-cooperative/')
  const names = ['home', 'projects', 'project-details', 'installments', 'mobile-detail']
  const links = page.locator('figure a')
  await expect(links).toHaveCount(names.length)
  for (const [index, name] of names.entries()) {
    const url = new URL(`images/housing/${name}.webp`, baseURL)
    const link = links.nth(index)
    const image = link.locator('img')
    await expect(link).toHaveAttribute('href', url.pathname)
    await expect(image).toHaveAttribute('src', url.pathname)
    await expect(image).toHaveAttribute('alt', /\S+/)
    const response = await page.request.get(url.href)
    expect((await response.body()).equals(readFileSync(`public/images/housing/${name}.webp`))).toBe(
      true,
    )
    const [width, height] =
      name === 'mobile-detail' ? ([390, 844] as const) : ([1500, 940] as const)
    for (const viewport of [390, 1440]) {
      await page.setViewportSize({ width: viewport, height: 900 })
      await image.scrollIntoViewIfNeeded()
      const size = await image.evaluate(async (img: HTMLImageElement) => {
        await img.decode()
        const rect = img.getBoundingClientRect()
        return {
          width: img.naturalWidth,
          height: img.naturalHeight,
          ratio: rect.width / rect.height,
        }
      })
      expect([size.width, size.height]).toEqual([width, height])
      expect(size.ratio).toBeCloseTo(width / height, 2)
    }
  }
})

test('warehouse screenshots are the original size and use the configured base', async ({
  page,
  baseURL,
}) => {
  await page.goto(warehousePath)
  const links = page.locator('figure a')
  await expect(links).toHaveCount(screens.length)
  await expect(page.getByText('Demo data', { exact: true })).toBeVisible()
  for (const [index, name] of screens.entries()) {
    const url = new URL(`images/wms/${name}.webp`, baseURL)
    const link = links.nth(index)
    await expect(link).toHaveAttribute('href', url.pathname)
    const img = link.locator('img')
    await expect(img).toHaveAttribute('src', url.pathname)
    await expect(img).toHaveAttribute('alt', /\S+/)
    const response = await page.request.get(url.href)
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('image/webp')
    await img.scrollIntoViewIfNeeded()
    expect(
      await img.evaluate(async (el: HTMLImageElement) => {
        await el.decode()
        return [el.naturalWidth, el.naturalHeight]
      }),
    ).toEqual([1500, 940])
  }
})

for (const mode of ['keyboard', 'touch'] as const) {
  test.describe(`warehouse walkthrough by ${mode}`, () => {
    const touch = mode === 'touch'
    test.use({
      hasTouch: touch,
      viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    })

    test('open the case study and every full-size image', async ({ page, baseURL }) => {
      await page.goto('./')
      const preview = page.getByRole('link', {
        name: 'View Warehouse Management System case study',
      })
      await expect(preview.locator('img')).toHaveAttribute(
        'src',
        new URL('images/wms/dashboard.webp', baseURL).pathname,
      )
      if (touch) {
        await preview.tap()
      } else {
        await page.getByRole('link', { name: 'Get in touch' }).focus()
        await page.keyboard.press('Tab')
        await expect(preview).toBeFocused()
        await expect(preview).toHaveCSS('outline-style', 'solid')
        await page.keyboard.press('Enter')
      }
      const study = new URL(warehousePath, baseURL).href
      await expect(page).toHaveURL(study)
      for (const [index, name] of screens.entries()) {
        const link = page.getByRole('link', {
          name: new RegExp(`Open ${name} at full resolution`, 'i'),
        })
        if (touch) {
          await link.tap()
        } else {
          await page.getByRole('link', { name: 'Selected work' }).focus()
          for (let i = 0; i <= index; i++) await page.keyboard.press('Tab')
          await expect(link).toBeFocused()
          await expect(link).toHaveCSS('outline-style', 'solid')
          await page.keyboard.press('Enter')
        }
        await expect(page).toHaveURL(new URL(`images/wms/${name}.webp`, baseURL).href)
        await page.goBack()
        await expect(page).toHaveURL(study)
      }
    })
  })
}

const summitLabel = ridge[summit][1].toLocaleString('en-US') + ' m'

test.describe('static hero', () => {
  test.use({ javaScriptEnabled: false })
  test('the landscape and location are present without scripts', async ({ page }) => {
    await page.goto('./')
    const figure = page.locator('.location')
    await expect(figure.locator('.altitude')).toHaveText(summitLabel)
    await expect(figure.locator('.relief')).toBeVisible()
    await expect(figure.locator('figcaption')).toContainText(profile.location)
    await expect(figure.locator('figcaption')).toContainText(profile.coordinates)
  })
})

test('moving over the ridge reveals binary data and follows the plotted height', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('./')
  const figure = page.locator('.location')
  const slice = figure.locator('.slice')
  const value = figure.locator('.altitude')
  await expect(figure.locator('input, button')).toHaveCount(0)
  await expect(value).toHaveText(summitLabel)
  await figure.hover({ position: { x: 15, y: 100 } })
  await expect(slice).toHaveCSS('opacity', '1')
  await expect(value).not.toHaveText(summitLabel)
  await page.mouse.move(0, 0)
  await expect(slice).toHaveCSS('opacity', '0')
  await expect(value).toHaveText(summitLabel)
  await figure.hover({ position: { x: 20, y: 100 } })
  await expect(slice).toHaveCSS('opacity', '1')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(slice).toHaveCSS('opacity', '0')
  await figure.click({ position: { x: 25, y: 50 } })
  await expect(value).toHaveText(summitLabel)
  await expect(slice).toHaveCSS('opacity', '0')
})

test.describe('touch interaction on the terrain', () => {
  test.use({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: 'no-preference',
  })
  test('a tap inspects the terrain briefly and restores the summit', async ({ page }) => {
    await page.goto('./')
    const figure = page.locator('.location')
    const value = figure.locator('.altitude')
    await expect(value).toHaveText(summitLabel)
    await figure.tap({ position: { x: 60, y: 110 } })
    await expect(value).not.toHaveText(summitLabel)
    await expect(value).toHaveText(summitLabel)
    await expect(figure.locator('.slice')).toHaveCSS('opacity', '0')
  })
})

for (const route of routes) {
  test(`section reveals are finite and run only once on ${route}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.setViewportSize({ width: 390, height: 640 })
    await page.goto(route)
    const target = page.locator(
      route === './' ? '#about h2' : '.case-section:last-of-type > div:first-child',
    )
    await page.evaluate(() => document.fonts.ready)
    await expect(target).not.toBeInViewport()
    const properties = await target.evaluate(async (el) => {
      const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))
      await frame()
      await frame()
      el.scrollIntoView({ behavior: 'instant', block: 'center' })
      for (let i = 0; i < 20; i++) {
        await frame()
        const animation = el.getAnimations()[0]
        if (animation?.effect instanceof KeyframeEffect) {
          const [start] = animation.effect.getKeyframes()
          await animation.finished
          return [start?.opacity, start?.transform]
        }
      }
      return []
    })
    expect(properties).toHaveLength(2)
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await expect(target).not.toBeInViewport()
    await target.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }))
    await expect(target).toBeInViewport()
    await expect(target).toHaveCSS('opacity', '1')
    expect(await target.evaluate((el) => el.getAnimations().length)).toBe(0)
  })
}
