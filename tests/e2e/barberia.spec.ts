import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

const serious = (results: Awaited<ReturnType<AxeBuilder['analyze']>>) =>
  results.violations.filter((violation) => violation.impact === 'serious' || violation.impact === 'critical');

test('the barber demo stays responsive and is not indexed', async ({ page }) => {
  await page.goto('./');
  await expect(page).toHaveTitle('Barbería El Faro en Guadalajara | Reserva de demostración');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  const robots = await page.request.get('robots.txt');
  expect(await robots.text()).toContain('Disallow: /');

  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(documentWidth).toBe(width);
  }
  expect(await page.locator('.faro-hero-media img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.locator('#servicios').scrollIntoViewIfNeeded();
  await expect(page.locator('.faro-sticky-book')).toBeVisible();
  await page.locator('#reservar').scrollIntoViewIfNeeded();
  await expect(page.locator('.faro-sticky-book')).toHaveCount(0);
});

test('a customer can reserve a free slot without sending personal data', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.method()));
  await page.goto('./');

  await page.locator('.faro-service-cta').nth(1).click();
  await expect(page.locator('.faro-booking-option.is-selected')).toContainText('Arreglo de barba');
  await page.getByRole('button', { name: /Elegir barbero y horario/ }).click();
  await page.locator('input[name="barber"][value="mateo"]').check();
  const date = await page.locator('#faro-date option').nth(3).getAttribute('value');
  await page.locator('#faro-date').selectOption(date ?? '');
  await expect(page.locator('.faro-times button.is-occupied').first()).toBeDisabled();
  await page.locator('.faro-times button').filter({ hasText: /^11:00$/ }).click();
  expect(serious(await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze())).toEqual([]);

  await page.getByRole('button', { name: /Continuar/ }).click();
  await page.locator('#faro-name').fill('Nombre Ficticio');
  await page.locator('#faro-phone').fill('123456789');
  expect(await page.locator('#faro-phone').evaluate((input: HTMLInputElement) => input.validity.valid)).toBe(false);
  await page.locator('#faro-phone').fill('3331234567');
  await page.getByRole('button', { name: /Confirmar cita de prueba/ }).click();

  const confirmation = page.locator('[role="status"]');
  await expect(confirmation).toContainText(/Folio FARO-/);
  await expect(confirmation).not.toContainText('Nombre Ficticio');
  await expect(confirmation).not.toContainText('3331234567');
  const message = new URL(await page.locator('.faro-confirmation-cta').getAttribute('href') ?? '').searchParams.get('text');
  expect(message).toContain('Barbería El Faro');
  expect(message).not.toContain('3331234567');
  expect(requests).not.toContain('POST');
});
