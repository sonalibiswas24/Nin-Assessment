// Utilities for resilient E2E flows on marketing sites
/** @param {import('@playwright/test').Page} page */
async function acceptCookiesIfPresent(page) {
  const candidates = [
    page.getByRole('button', { name: /accept all|accept|allow all|agree|ok|got it/i }),
    page.locator('button[aria-label*="accept" i]'),
    page.locator('button:has-text("Accept")')
  ];
  for (const locator of candidates) {
    try {
      if (await locator.first().isVisible()) {
        await locator.first().click({ trial: false }).catch(() => {});
        break;
      }
    } catch {}
  }
}

/** @param {import('@playwright/test').Page} page */
async function waitForNetworkIdle(page) {
  await page.waitForLoadState('domcontentloaded');
  await page.waitForLoadState('networkidle').catch(() => {});
}

async function expectOneVisible(expect, locators) {
  let anyVisible = false;
  for (const locator of locators) {
    try {
      if (await locator.first().isVisible()) {
        anyVisible = true;
        break;
      }
    } catch {}
  }
  await expect(anyVisible).toBeTruthy();
}

/** @param {import('@playwright/test').Page} page */
async function openMobileMenuIfPresent(page) {
  const toggles = [
    page.getByRole('button', { name: /menu|open menu|navigation|toggle/i }),
    page.locator('button[aria-label*="menu" i]'),
    page.locator('[data-testid*="menu" i], [data-test*="menu" i]'),
  ];
  for (const locator of toggles) {
    try {
      if (await locator.first().isVisible()) {
        await locator.first().click();
        await waitForNetworkIdle(page);
        break;
      }
    } catch {}
  }
}

async function firstVisible(locators) {
  for (const locator of locators) {
    try {
      if (await locator.first().isVisible()) {
        return locator.first();
      }
    } catch {}
  }
  return null;
}

module.exports = {
  acceptCookiesIfPresent,
  waitForNetworkIdle,
  expectOneVisible,
  openMobileMenuIfPresent,
  firstVisible,
};