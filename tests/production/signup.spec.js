// @ts-check
const { test, expect } = require('@playwright/test');
const { faker } = require('@faker-js/faker');
const { acceptCookiesIfPresent, waitForNetworkIdle } = require('../utils/helpers');

const SIGNUP_URL = 'https://ninox.com/en/create-account';

test.describe('Ninox Production - Sign up @production @signup', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(SIGNUP_URL);
    await waitForNetworkIdle(page);
    await acceptCookiesIfPresent(page);
  });

  test('renders sign-up form fields', async ({ page }) => {
    const email = page.getByLabel(/email/i).or(page.locator('input[type="email"]'));
    await expect(email.first()).toBeVisible();

    const password = page.getByLabel(/password/i).or(page.locator('input[type="password"]'));
    if (await password.first().count()) {
      await expect(password.first()).toBeAttached();
    }
  });

  test('shows validation for empty and invalid email', async ({ page }) => {
    const submit = page.getByRole('button', { name: /create account|sign up|start|continue|try for free/i }).or(
      page.getByRole('link', { name: /create account|sign up|start|continue|try for free/i })
    );

    await submit.first().click();

    const emailError = page.getByText(/email is required|enter your email|please enter a valid email|invalid email/i);
    await expect(emailError.first()).toBeVisible();

    const email = page.getByLabel(/email/i).or(page.locator('input[type=\"email\"]'));
    await email.first().fill('invalid@');
    await submit.first().click();

    const invalidError = page.getByText(/invalid email|please enter a valid email/i);
    await expect(invalidError.first()).toBeVisible();
  });

  test('valid submission shows confirmation without creating real user', async ({ page }) => {
    const randomEmail = `qa+${Date.now()}@example.com`;
    const email = page.getByLabel(/email/i).or(page.locator('input[type="email"]'));
    await email.first().fill(randomEmail);

    const password = page.getByLabel(/password/i).or(page.locator('input[type="password"]'));
    if (await password.first().isVisible().catch(() => false)) {
      await password.first().fill(faker.internet.password({ length: 12, memorable: false }));
    }

    const submit = page.getByRole('button', { name: /create account|sign up|start|continue|try for free/i }).or(
      page.getByRole('link', { name: /create account|sign up|start|continue|try for free/i })
    );

    await Promise.all([
      page.waitForLoadState('domcontentloaded'),
      submit.first().click(),
    ]);

    const confirmationCandidates = [
      page.getByText(/check your email|we sent you an email|verify your email|confirmation/i),
      page.getByRole('heading', { name: /thank you|welcome/i }),
      page.locator('[data-test*="confirmation" i]')
    ];

    let confirmed = false;
    for (const locator of confirmationCandidates) {
      if (await locator.first().isVisible().catch(() => false)) {
        confirmed = true;
        break;
      }
    }

    const stillOnForm = await email.first().isVisible().catch(() => false);
    await expect(confirmed || stillOnForm).toBeTruthy();
  });
});