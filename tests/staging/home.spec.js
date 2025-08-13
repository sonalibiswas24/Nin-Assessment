// @ts-check
const { test, expect } = require('@playwright/test');
const { acceptCookiesIfPresent, waitForNetworkIdle, expectOneVisible, openMobileMenuIfPresent, firstVisible } = require('../utils/helpers');

const STAGING_PATH = '/en';

test.describe('Ninox Staging - Homepage @staging', () => {
  test.beforeEach(async ({ page, baseURL }) => {
    await page.goto(baseURL + STAGING_PATH);
    await waitForNetworkIdle(page);
    await acceptCookiesIfPresent(page);
  });

  test('renders hero and core CTAs', async ({ page, isMobile }) => {
    const heroHeading = page.getByRole('heading', { name: /low-?code platform|data-centric solutions/i });
    await expect(heroHeading).toBeVisible();

    if (isMobile) await openMobileMenuIfPresent(page);

    const tryForFree = page.getByRole('link', { name: /try for free/i }).or(page.getByRole('button', { name: /try for free/i }));
    const bookDemo = page.getByRole('link', { name: /book a demo/i }).or(page.getByRole('button', { name: /book a demo/i }));

    const visibleTry = await firstVisible([tryForFree]);
    const visibleDemo = await firstVisible([bookDemo]);
    await expect(!!visibleTry || !!visibleDemo).toBeTruthy();

    await expectOneVisible(expect, [
      page.getByRole('link', { name: /platforms/i }),
      page.getByRole('link', { name: /why ninox/i }),
      page.getByRole('link', { name: /solutions/i }),
      page.getByRole('link', { name: /pricing/i }),
    ]);
  });

  test('Sign in link is present and navigates', async ({ page, isMobile }) => {
    if (isMobile) await openMobileMenuIfPresent(page);

    const signIn = page.getByRole('link', { name: /sign in/i }).or(page.getByRole('button', { name: /sign in/i }));
    const visibleSignIn = await firstVisible([signIn]);

    if (!visibleSignIn) {
      test.info().annotations.push({ type: 'note', description: 'Sign in not visible on this viewport; skipping navigation check.' });
      test.fixme(true, 'Sign in not visible on this viewport');
    }

    await Promise.all([
      page.waitForURL(/login|sign-?in|account/i, { waitUntil: 'domcontentloaded' }),
      visibleSignIn.click(),
    ]);
    await expect(page).toHaveURL(/login|sign-?in|account/i);
  });

  test('Try for free CTA leads to sign-up flow', async ({ page, isMobile }) => {
    if (isMobile) await openMobileMenuIfPresent(page);

    const tryForFree = page.getByRole('link', { name: /try for free/i }).or(page.getByRole('button', { name: /try for free/i }));
    const visibleTry = await firstVisible([tryForFree]);

    if (!visibleTry) {
      test.info().annotations.push({ type: 'note', description: 'Try for free not visible on this viewport; skipping.' });
      test.fixme(true, 'Try for free not visible on this viewport');
    }

    await Promise.all([
      page.waitForLoadState('domcontentloaded'),
      visibleTry.click(),
    ]);

    await acceptCookiesIfPresent(page);

    const urlMatches = /create-account|signup|register|trial|ninox\.com/i.test(page.url());
    const emailField = page.getByLabel(/email/i).or(page.locator('input[type="email"]'));
    const isEmailVisible = await emailField.first().isVisible().catch(() => false);
    await expect(urlMatches || isEmailVisible).toBeTruthy();
  });

  test('Language switcher can open (if present)', async ({ page }) => {
    const languageToggle = page.getByRole('button', { name: /language|english|german|spanish|french/i }).or(
      page.getByRole('link', { name: /language|english|german|spanish|french/i })
    );

    if (await languageToggle.first().isVisible().catch(() => false)) {
      await languageToggle.first().click();
      await expectOneVisible(expect, [
        page.getByRole('menuitem', { name: /english/i }),
        page.getByRole('menuitem', { name: /german/i }),
        page.getByRole('menuitem', { name: /spanish/i }),
        page.getByRole('menuitem', { name: /french/i }),
      ]);
    } else {
      test.info().annotations.push({ type: 'note', description: 'Language switcher not present on this viewport.' });
    }
  });
});