const { test, expect } = require('@playwright/test');

// MISSION 4 — First GET /api/stations fails with 503, retry reaches the real server

test('station API outage shows an error and retry restores results', async ({ page }) => {
  let attempts = 0;
  await page.route('**/api/stations', async route => {
    attempts++;
    if (attempts === 1) {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Service unavailable' })
      });
    } else {
      await route.continue();
    }
  });

  await page.goto('/');

  // Error state
  const alert = page.getByRole('alert').filter({ hasText: 'Unable to load stations.' });
  await expect(alert).toBeVisible();

  // Recovery
  await page.getByRole('button', { name: 'Retry loading' }).click();
  await expect(page.getByTestId('station-card')).toHaveCount(4);
  await expect(alert).toBeHidden();
  expect(attempts).toBe(2);
});