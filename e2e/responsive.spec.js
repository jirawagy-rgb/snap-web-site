const fs = require('node:fs');
const path = require('node:path');
const { expect, test } = require('@playwright/test');

const staticSiteRoot = path.join(__dirname, '..', '_site');
const staticContentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp'
};

function resolveStaticPath(requestUrl) {
  const url = new URL(requestUrl);
  const requestPath = decodeURIComponent(url.pathname);
  const relativePath = requestPath === '/' ? 'index.html' : requestPath.replace(/^\/+/, '');
  const filePath = path.normalize(path.join(staticSiteRoot, relativePath));

  if (!filePath.startsWith(staticSiteRoot)) {
    return null;
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    return path.join(filePath, 'index.html');
  }

  if (!path.extname(filePath)) {
    return path.join(filePath, 'index.html');
  }

  return filePath;
}

async function fulfillStaticSite(route) {
  const filePath = resolveStaticPath(route.request().url());

  if (!filePath || !fs.existsSync(filePath)) {
    await route.fulfill({ status: 404, body: 'Not found' });
    return;
  }

  await route.fulfill({
    path: filePath,
    contentType: staticContentTypes[path.extname(filePath)] || 'application/octet-stream'
  });
}

test.beforeEach(async ({ page }) => {
  if (process.env.E2E_STATIC_FULFILL) {
    await page.route('http://127.0.0.1:8080/**', fulfillStaticSite);
  }
});

async function acceptMinimalCookies(page) {
  await page.addInitScript(() => {
    localStorage.setItem(
      'snap_cookie_consent',
      JSON.stringify({ necessary: true, analytics: false, marketing: false })
    );
  });
}

async function expectNoHorizontalOverflow(page) {
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  );

  expect(hasHorizontalOverflow).toBe(false);
}

test('homepage responsive layout has no horizontal overflow', async ({ page }) => {
  await acceptMinimalCookies(page);

  await page.goto('/');

  await expect(page.locator('main')).toBeVisible();
  await expect(page.locator('a[href^="tel:"]:visible').first()).toBeVisible();

  await expectNoHorizontalOverflow(page);

  if (!process.env.E2E_HEADED) {
    await expect(page).toHaveScreenshot(`homepage-${test.info().project.name}.png`, {
      fullPage: true,
      mask: [page.locator('.map-frame iframe')]
    });
  }
});

test('key subpages render responsive smoke content', async ({ page }) => {
  await acceptMinimalCookies(page);

  const routes = [
    {
      path: '/sluzby/',
      currentPage: 'Služby',
      heading: /Servis telefonů/
    },
    {
      path: '/faq/',
      currentPage: 'FAQ',
      heading: /Nejčastější otázky před opravou/
    },
    {
      path: '/kontakt/',
      currentPage: 'Kontakt',
      heading: /Ozvěte se/
    }
  ];

  for (const route of routes) {
    await page.goto(route.path);

    await expect(page.locator('main')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: route.heading })).toBeVisible();
    await expect(page.locator('#navMenu')).toContainText(route.currentPage);
    await expect(page.locator('a[href^="tel:"]:visible').first()).toBeVisible();
    await expectNoHorizontalOverflow(page);
  }
});

test('mobile menu opens, navigates, and closes', async ({ page, viewport }) => {
  test.skip(viewport.width !== 390, 'Mobile menu smoke is scoped to the mobile viewport.');
  await acceptMinimalCookies(page);

  await page.goto('/');

  const navToggle = page.locator('#navToggle');
  const navMenu = page.locator('#navMenu');

  await expect(navToggle).toBeVisible();
  await expect(navToggle).toHaveAccessibleName('Otevřít menu');
  await expect(navToggle).toHaveAttribute('aria-expanded', 'false');

  await navToggle.click();
  await expect(navToggle).toHaveAttribute('aria-expanded', 'true');
  await expect(navToggle).toHaveAccessibleName('Zavřít menu');
  await expect(navMenu).toHaveClass(/open/);

  await navMenu.getByRole('link', { name: 'FAQ' }).click();
  await expect(page).toHaveURL(/\/faq\/$/);
  await expect(navToggle).toHaveAttribute('aria-expanded', 'false');
  await expect(navMenu).not.toHaveClass(/open/);
});

test('faq accordion toggles answers open', async ({ page }) => {
  await acceptMinimalCookies(page);

  await page.goto('/faq/');

  const firstQuestion = page.locator('.faq-question').first();
  const firstItem = page.locator('.faq-item').first();

  await expect(firstQuestion).toHaveAttribute('aria-expanded', 'false');
  await expect(firstItem).not.toHaveClass(/open/);

  await firstQuestion.click();

  await expect(firstQuestion).toHaveAttribute('aria-expanded', 'true');
  await expect(firstItem).toHaveClass(/open/);
  await expect(firstItem.locator('.faq-answer-inner')).toBeVisible();
});

test('cookie settings modal saves preferences', async ({ page }) => {
  await page.goto('/');

  const banner = page.locator('#cookieBanner');
  const modal = page.locator('#cookieModal');

  await expect(banner).toHaveClass(/show/);
  await page.getByRole('button', { name: 'Nastavení' }).click();

  await expect(modal).toHaveClass(/show/);
  await page
    .locator('.cookie-option')
    .filter({ hasText: 'Analytické cookies' })
    .locator('.cookie-toggle-slider')
    .click();
  await expect(page.locator('#cookieAnalytics')).toBeChecked();
  await expect(page.locator('#cookieMarketing')).not.toBeChecked();
  await page.getByRole('button', { name: 'Uložit volbu' }).click();

  await expect(modal).not.toHaveClass(/show/);
  await expect(banner).not.toHaveClass(/show/);

  const consent = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('snap_cookie_consent'))
  );
  expect(consent).toMatchObject({
    necessary: true,
    analytics: true,
    marketing: false
  });
});

test('contact CTAs route to contact page and expose direct phone action', async ({ page }) => {
  await acceptMinimalCookies(page);

  await page.goto('/sluzby/');
  await page.getByRole('link', { name: 'Rychlá poptávka' }).click();
  await expect(page).toHaveURL(/\/kontakt\/$/);

  await expect(page.getByRole('heading', { level: 1, name: /Ozvěte se/ })).toBeVisible();

  const detailsLink = page.getByRole('link', { name: 'Zobrazit údaje' });
  await detailsLink.click();
  await expect(page).toHaveURL(/\/kontakt\/#kontaktni-udaje$/);
  await expect(page.locator('#kontaktni-udaje')).toBeVisible();
  await expect(page.locator('#kontaktni-udaje a[href^="tel:"]').first()).toBeVisible();
});
